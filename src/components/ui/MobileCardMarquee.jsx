import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { ChevronLeft, ChevronRight, Pause, Play } from "lucide-react";
import { useReducedMotion } from "framer-motion";
import { useLang } from "@/i18n";
import { cn } from "@/lib/utils";

const clamp = (val, min, max) => Math.min(max, Math.max(min, val));
const easeInOutCubic = (t) =>
  t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;

/**
 * High-performance, viewport-aware liquid card carousel for mobile portrait view.
 * - Starts its reading timer & progress fill ONLY when scrolled into view (IntersectionObserver)
 *   and pauses automatically off-screen or when the tab is hidden.
 * - Zero layout thrashing: slide centers & strides are cached via ResizeObserver (never read in rAF).
 * - Zero mid-glide React re-renders: compositor-only transform/opacity updates run directly on DOM nodes,
 *   and React state commits cleanly when a card settles into center.
 * - Symmetric easeInOutCubic liquid glide + rounded exact snap restore for zero end-of-transition stutter.
 * - Native 120fps touch swipe on phones + smooth mouse drag-to-scroll with flick inertia.
 */
export function MobileCardMarquee({
  items,
  renderItem,
  durationSeconds,
  autoAdvanceMs,
  cardClassName = "w-[82vw] max-w-[324px]",
  className,
  showControls = true,
  direction = "left",
  autoPlay = true,
  ariaLabel,
}) {
  const lang = useLang();
  const prefersReduced = useReducedMotion();
  const count = items?.length ?? 0;

  // Comfortable, unhurried per-card reading duration (5.2s default)
  const intervalMs =
    autoAdvanceMs ??
    (durationSeconds
      ? clamp(Math.round((durationSeconds / Math.max(count, 1)) * 600), 4600, 6800)
      : 5200);

  const rootRef = useRef(null);
  const trackRef = useRef(null);
  const slideRefs = useRef([]);

  // Cached geometry so rAF never triggers forced synchronous layout
  const metricsRef = useRef({
    trackW: 0,
    stride: 300,
    centers: [],
    targets: [],
  });

  const [sidePad, setSidePad] = useState(24);
  const [activeIndex, setActiveIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const [interacting, setInteracting] = useState(false);
  const [isGliding, setIsGliding] = useState(false);
  const [isInView, setIsInView] = useState(false);
  const [isPageVisible, setIsPageVisible] = useState(
    () => typeof document === "undefined" || !document.hidden,
  );
  const [progressCycle, setProgressCycle] = useState(0);

  const activeIndexRef = useRef(0);
  const glideRafRef = useRef(0);
  const physicsRafRef = useRef(0);
  const runPhysicsFrameRef = useRef(null);
  const isGlidingRef = useRef(false);
  const scrollIdleTimerRef = useRef(0);
  const resumeTimerRef = useRef(0);
  const lastScrollLeftRef = useRef(0);
  const lastTimeRef = useRef(0);
  const smoothVelRef = useRef(0);
  const dragRef = useRef({
    active: false,
    pointerId: -1,
    startX: 0,
    startScrollLeft: 0,
    lastX: 0,
    lastTime: 0,
    velocity: 0,
    moved: false,
  });
  const suppressClickRef = useRef(false);

  // Only tick progress & auto-advance when actually visible on screen, resting, and not paused
  const canAutoPlay =
    autoPlay &&
    !prefersReduced &&
    count > 1 &&
    isInView &&
    isPageVisible &&
    !paused &&
    !interacting &&
    !isGliding;

  // Measure & cache slide geometry cleanly outside animation frames
  const measureMetrics = useCallback(() => {
    const track = trackRef.current;
    const firstSlide = slideRefs.current[0];
    if (!track || !firstSlide) return;

    const trackW = track.clientWidth;
    const cardW = firstSlide.offsetWidth;
    if (trackW <= 0 || cardW <= 0) return;

    const nextPad = Math.max(16, Math.round((trackW - cardW) / 2));
    setSidePad((prev) => (Math.abs(prev - nextPad) > 1 ? nextPad : prev));

    const centers = [];
    const targets = [];
    for (let i = 0; i < count; i++) {
      const slide = slideRefs.current[i];
      if (!slide) {
        centers.push(0);
        targets.push(0);
        continue;
      }
      const center = slide.offsetLeft + slide.offsetWidth / 2;
      centers.push(center);
      targets.push(Math.max(0, Math.round(center - trackW / 2)));
    }

    const stride =
      centers.length >= 2 ? Math.max(1, centers[1] - centers[0]) : Math.max(1, cardW + 14);

    metricsRef.current = { trackW, stride, centers, targets };
  }, [count]);

  useLayoutEffect(() => {
    measureMetrics();
  }, [measureMetrics, cardClassName, sidePad]);

  useEffect(() => {
    const track = trackRef.current;
    if (!track || typeof ResizeObserver === "undefined") return undefined;
    const ro = new ResizeObserver(measureMetrics);
    ro.observe(track);
    if (slideRefs.current[0]) ro.observe(slideRefs.current[0]);
    return () => ro.disconnect();
  }, [measureMetrics, count]);

  // Helper to apply compositor-only transforms from cached metrics (zero layout reads!)
  const runPhysicsFrame = useCallback(() => {
    physicsRafRef.current = 0;
    const track = trackRef.current;
    if (!track) return;

    const { trackW, stride, centers } = metricsRef.current;
    if (!trackW || !centers.length) return;

    const now = performance.now();
    const dt = Math.min(0.05, Math.max(0.004, (now - (lastTimeRef.current || now)) / 1000));
    lastTimeRef.current = now;

    const scrollLeft = track.scrollLeft;
    const instVel = (scrollLeft - lastScrollLeftRef.current) / dt;
    lastScrollLeftRef.current = scrollLeft;

    // Smoothly damped scroll velocity for subtle liquid skew
    const alpha = 1 - Math.exp(-dt * 14);
    smoothVelRef.current += (instVel - smoothVelRef.current) * alpha;
    if (Math.abs(smoothVelRef.current) < 6) smoothVelRef.current = 0;

    const vel = smoothVelRef.current;
    const viewCenter = scrollLeft + trackW / 2;

    let best = 0;
    let bestDist = Infinity;

    for (let i = 0; i < count; i++) {
      const slide = slideRefs.current[i];
      if (!slide) continue;
      const center = centers[i] ?? 0;
      const signed = center - viewCenter;
      const absDist = Math.abs(signed);
      if (absDist < bestDist) {
        bestDist = absDist;
        best = i;
      }

      if (prefersReduced) continue;

      // Calm, fluent compositor-only depth (no jarring skew wobble)
      const absN = Math.min(absDist / stride, 1);
      const eased = absN * absN * (3 - 2 * absN);
      const scale = 1 - eased * 0.032;
      const translateY = eased * 2;
      const opacity = 1 - eased * 0.2;

      slide.style.transform = `translate3d(0, ${translateY.toFixed(2)}px, 0) scale(${scale.toFixed(4)})`;
      slide.style.opacity = opacity.toFixed(3);
    }

    // Update active DOM attribute directly without forcing mid-glide React re-renders
    for (let i = 0; i < count; i++) {
      const slide = slideRefs.current[i];
      if (!slide) continue;
      const nextAttr = i === best ? "true" : "false";
      if (slide.dataset.active !== nextAttr) {
        slide.dataset.active = nextAttr;
      }
    }

    // Only commit React index mid-scroll during manual user swipe (never mid programmatic glide)
    if (!isGlidingRef.current && best !== activeIndexRef.current) {
      activeIndexRef.current = best;
      setActiveIndex(best);
    }

    // Continue damping velocity smoothly until settled at rest
    if (!prefersReduced && Math.abs(vel) >= 6 && runPhysicsFrameRef.current) {
      physicsRafRef.current = requestAnimationFrame(runPhysicsFrameRef.current);
    }
  }, [count, prefersReduced]);

  useEffect(() => {
    runPhysicsFrameRef.current = runPhysicsFrame;
  }, [runPhysicsFrame]);

  const schedulePhysics = useCallback(() => {
    if (!physicsRafRef.current && runPhysicsFrameRef.current) {
      physicsRafRef.current = requestAnimationFrame(runPhysicsFrameRef.current);
    }
  }, []);

  // Cancel any in-flight programmatic glide safely
  const cancelGlide = useCallback(() => {
    if (glideRafRef.current) {
      cancelAnimationFrame(glideRafRef.current);
      glideRafRef.current = 0;
    }
    if (isGlidingRef.current) {
      isGlidingRef.current = false;
      setIsGliding(false);
    }
    const track = trackRef.current;
    if (track && track.dataset.gliding === "true") {
      track.dataset.gliding = "false";
      track.style.scrollSnapType = "";
    }
  }, []);

  const findNearestIndex = useCallback(() => {
    const track = trackRef.current;
    const { trackW, centers } = metricsRef.current;
    if (!track || !centers.length) return 0;
    const viewCenter = track.scrollLeft + trackW / 2;
    let best = 0;
    let bestDist = Infinity;
    for (let i = 0; i < centers.length; i++) {
      const dist = Math.abs(centers[i] - viewCenter);
      if (dist < bestDist) {
        bestDist = dist;
        best = i;
      }
    }
    return best;
  }, []);

  // Track viewport visibility so animation & timer start fresh ONLY when the card deck appears
  useEffect(() => {
    const root = rootRef.current;
    if (!root || typeof IntersectionObserver === "undefined") {
      queueMicrotask(() => setIsInView(true));
      return undefined;
    }

    const io = new IntersectionObserver(
      ([entry]) => {
        const visible = entry.isIntersecting && entry.intersectionRatio >= 0.35;
        setIsInView((prev) => {
          if (visible && !prev) {
            setProgressCycle((c) => c + 1);
          } else if (!visible && prev) {
            cancelGlide();
          }
          return visible;
        });
      },
      { threshold: [0, 0.35, 0.6] },
    );
    io.observe(root);
    return () => io.disconnect();
  }, [cancelGlide]);

  // Pause cleanly when user switches browser tabs
  useEffect(() => {
    const onVisibility = () => {
      const visible = !document.hidden;
      setIsPageVisible(visible);
      if (visible) setProgressCycle((c) => c + 1);
      else cancelGlide();
    };
    document.addEventListener("visibilitychange", onVisibility);
    return () => document.removeEventListener("visibilitychange", onVisibility);
  }, [cancelGlide]);

  // Run initial compositor pass after geometry is measured
  useEffect(() => {
    schedulePhysics();
  }, [schedulePhysics, sidePad, count]);

  // Smooth symmetrical liquid glide with zero end-of-transition snap stutter
  const scrollToIndex = useCallback(
    (targetIdx, { duration = 560 } = {}) => {
      const track = trackRef.current;
      if (!track || count === 0) return;
      const wrapped = ((targetIdx % count) + count) % count;

      cancelGlide();
      if (!metricsRef.current.targets.length) measureMetrics();

      const targetLeft = metricsRef.current.targets[wrapped] ?? 0;
      const startLeft = track.scrollLeft;
      const delta = targetLeft - startLeft;

      if (Math.abs(delta) < 1 || prefersReduced) {
        track.scrollLeft = targetLeft;
        lastScrollLeftRef.current = targetLeft;
        smoothVelRef.current = 0;
        activeIndexRef.current = wrapped;
        setActiveIndex(wrapped);
        setProgressCycle((c) => c + 1);
        schedulePhysics();
        return;
      }

      // Scale duration gently for calm, fluent multi-card glides
      const cardsMoved = Math.max(1, Math.abs(delta) / Math.max(metricsRef.current.stride, 1));
      const totalMs = Math.round(clamp(duration + (cardsMoved - 1) * 90, 680, 1080));
      const startTime = performance.now();

      isGlidingRef.current = true;
      setIsGliding(true);
      track.dataset.gliding = "true";
      track.style.scrollSnapType = "none";

      const tick = (now) => {
        const t = clamp((now - startTime) / totalMs, 0, 1);
        const eased = easeInOutCubic(t);
        track.scrollLeft = startLeft + delta * eased;
        schedulePhysics();

        if (t < 1) {
          glideRafRef.current = requestAnimationFrame(tick);
        } else {
          // Land on the exact rounded snap coordinate so restoring snap causes 0px jump
          glideRafRef.current = 0;
          track.scrollLeft = targetLeft;
          lastScrollLeftRef.current = targetLeft;
          smoothVelRef.current = 0;
          track.dataset.gliding = "false";
          track.style.scrollSnapType = "";
          isGlidingRef.current = false;
          activeIndexRef.current = wrapped;
          setActiveIndex(wrapped);
          setIsGliding(false);
          setProgressCycle((c) => c + 1);
          schedulePhysics();
        }
      };

      glideRafRef.current = requestAnimationFrame(tick);
    },
    [cancelGlide, count, measureMetrics, prefersReduced, schedulePhysics],
  );

  const pauseBrieflyAfterInteraction = useCallback((delayMs = 3600) => {
    setInteracting(true);
    window.clearTimeout(resumeTimerRef.current);
    resumeTimerRef.current = window.setTimeout(() => {
      setInteracting(false);
      setProgressCycle((c) => c + 1);
    }, delayMs);
  }, []);

  const handleScroll = useCallback(() => {
    schedulePhysics();
    if (isGlidingRef.current) return;
    window.clearTimeout(scrollIdleTimerRef.current);
    scrollIdleTimerRef.current = window.setTimeout(() => {
      const idx = findNearestIndex();
      if (idx !== activeIndexRef.current) {
        activeIndexRef.current = idx;
        setActiveIndex(idx);
      }
      setProgressCycle((c) => c + 1);
      schedulePhysics();
    }, 110);
  }, [findNearestIndex, schedulePhysics]);

  const handleTouchStart = useCallback(() => {
    cancelGlide();
    setInteracting(true);
    window.clearTimeout(resumeTimerRef.current);
  }, [cancelGlide]);

  const handleTouchEnd = useCallback(() => {
    pauseBrieflyAfterInteraction(3800);
  }, [pauseBrieflyAfterInteraction]);

  const handleWheel = useCallback(
    (e) => {
      if (Math.abs(e.deltaX) > Math.abs(e.deltaY) * 0.6 && Math.abs(e.deltaX) > 2) {
        cancelGlide();
        pauseBrieflyAfterInteraction(3800);
      }
    },
    [cancelGlide, pauseBrieflyAfterInteraction],
  );

  // Mouse drag-to-scroll with flick inertia for desktop mobile previews & touchscreens
  const handlePointerDown = useCallback(
    (e) => {
      if (e.pointerType !== "mouse" || e.button !== 0) return;
      const track = trackRef.current;
      if (!track) return;

      cancelGlide();
      setInteracting(true);
      window.clearTimeout(resumeTimerRef.current);

      dragRef.current = {
        active: true,
        pointerId: e.pointerId,
        startX: e.clientX,
        startScrollLeft: track.scrollLeft,
        lastX: e.clientX,
        lastTime: performance.now(),
        velocity: 0,
        moved: false,
      };
      suppressClickRef.current = false;
      track.style.scrollSnapType = "none";
      track.style.cursor = "grabbing";
    },
    [cancelGlide],
  );

  const handlePointerMove = useCallback(
    (e) => {
      const drag = dragRef.current;
      if (!drag.active || e.pointerId !== drag.pointerId) return;
      const track = trackRef.current;
      if (!track) return;

      const dx = e.clientX - drag.startX;
      if (Math.abs(dx) > 6 && !drag.moved) {
        drag.moved = true;
        try {
          track.setPointerCapture(e.pointerId);
        } catch {
          // Ignore if unavailable
        }
      }

      if (drag.moved) {
        e.preventDefault();
        const now = performance.now();
        const dt = Math.max(4, now - drag.lastTime);
        drag.velocity = (drag.lastX - e.clientX) / dt;
        drag.lastX = e.clientX;
        drag.lastTime = now;
        track.scrollLeft = drag.startScrollLeft - dx;
        schedulePhysics();
      }
    },
    [schedulePhysics],
  );

  const finishMouseDrag = useCallback(
    (e) => {
      const drag = dragRef.current;
      if (!drag.active || (e && e.pointerId !== drag.pointerId)) return;
      const track = trackRef.current;
      drag.active = false;

      if (track) {
        track.style.cursor = "";
        try {
          if (track.hasPointerCapture(drag.pointerId)) {
            track.releasePointerCapture(drag.pointerId);
          }
        } catch {
          // Ignore
        }
      }

      if (drag.moved && track) {
        suppressClickRef.current = true;
        window.setTimeout(() => {
          suppressClickRef.current = false;
        }, 60);

        const current = findNearestIndex();
        let target = current;
        if (drag.velocity > 0.35 && current < count - 1) target = current + 1;
        else if (drag.velocity < -0.35 && current > 0) target = current - 1;
        scrollToIndex(target, { duration: 680 });
      } else if (track) {
        track.style.scrollSnapType = "";
      }

      pauseBrieflyAfterInteraction(3800);
    },
    [count, findNearestIndex, pauseBrieflyAfterInteraction, scrollToIndex],
  );

  // Prevent accidental link navigation when dragging or tapping a peeking off-center card
  const handleTrackClickCapture = useCallback(
    (e) => {
      if (suppressClickRef.current) {
        e.preventDefault();
        e.stopPropagation();
        return;
      }

      const clickedSlide = e.target.closest?.("[data-vc-slide-index]");
      if (!clickedSlide) return;
      const idx = Number(clickedSlide.getAttribute("data-vc-slide-index"));
      if (Number.isFinite(idx) && idx !== activeIndexRef.current) {
        e.preventDefault();
        e.stopPropagation();
        scrollToIndex(idx, { duration: 720 });
        pauseBrieflyAfterInteraction(4200);
      }
    },
    [pauseBrieflyAfterInteraction, scrollToIndex],
  );

  // Auto-advance fires calmly ONLY when card is resting on screen & progress completes
  useEffect(() => {
    if (!canAutoPlay) return undefined;
    const timer = window.setTimeout(() => {
      const delta = direction === "right" ? -1 : 1;
      scrollToIndex(activeIndexRef.current + delta, { duration: 800 });
    }, intervalMs);
    return () => window.clearTimeout(timer);
  }, [canAutoPlay, progressCycle, activeIndex, direction, intervalMs, scrollToIndex]);

  const handleKeyDown = useCallback(
    (e) => {
      if (e.key === "ArrowRight") {
        e.preventDefault();
        scrollToIndex(activeIndexRef.current + 1, { duration: 720 });
        pauseBrieflyAfterInteraction(4500);
      } else if (e.key === "ArrowLeft") {
        e.preventDefault();
        scrollToIndex(activeIndexRef.current - 1, { duration: 720 });
        pauseBrieflyAfterInteraction(4500);
      }
    },
    [pauseBrieflyAfterInteraction, scrollToIndex],
  );

  useEffect(() => {
    return () => {
      cancelGlide();
      if (physicsRafRef.current) cancelAnimationFrame(physicsRafRef.current);
      window.clearTimeout(scrollIdleTimerRef.current);
      window.clearTimeout(resumeTimerRef.current);
    };
  }, [cancelGlide]);

  if (!count) return null;

  const paddedIndex = String(activeIndex + 1).padStart(2, "0");
  const paddedTotal = String(count).padStart(2, "0");
  const showCompactDots = count <= 8;
  const denseDots = count > 5;

  return (
    <div
      ref={rootRef}
      role="region"
      aria-roledescription="carousel"
      aria-label={
        ariaLabel ??
        (lang === "pl" ? "Interaktywna karuzela kart" : "Interactive card carousel")
      }
      onKeyDown={handleKeyDown}
      onFocus={() => setInteracting(true)}
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget)) {
          pauseBrieflyAfterInteraction(1800);
        }
      }}
      onMouseEnter={() => setInteracting(true)}
      onMouseLeave={() => {
        if (!dragRef.current.active) pauseBrieflyAfterInteraction(1400);
      }}
      className={cn("vc-liquid-carousel relative select-none", className)}
    >
      {/* Scrollable liquid track with centered active card & crisp peeking neighbors */}
      <div
        ref={trackRef}
        onScroll={handleScroll}
        onTouchStart={handleTouchStart}
        onTouchEnd={handleTouchEnd}
        onTouchCancel={handleTouchEnd}
        onWheel={handleWheel}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={finishMouseDrag}
        onPointerCancel={finishMouseDrag}
        onClickCapture={handleTrackClickCapture}
        style={{
          paddingInline: `${sidePad}px`,
          scrollPaddingInline: `${sidePad}px`,
          touchAction: "pan-x pan-y pinch-zoom",
          overscrollBehaviorX: "contain",
          WebkitOverflowScrolling: "touch",
        }}
        className="vc-no-scrollbar -mx-4 flex cursor-grab snap-x snap-mandatory items-stretch gap-3.5 overflow-x-auto py-3 active:cursor-grabbing"
      >
        {items.map((item, idx) => (
          <div
            key={item.key ?? idx}
            ref={(el) => {
              slideRefs.current[idx] = el;
            }}
            data-vc-slide-index={idx}
            data-active={idx === activeIndex ? "true" : "false"}
            role="group"
            aria-roledescription="slide"
            aria-label={`${idx + 1} / ${count}`}
            className={cn(
              "vc-liquid-slide relative shrink-0 snap-center self-stretch",
              cardClassName,
            )}
          >
            <div className="h-full select-text">{renderItem(item, idx, false)}</div>
          </div>
        ))}
      </div>

      {/* Single-line, non-wrapping interactive footer controls */}
      {showControls && count > 1 && (
        <div className="mt-2 flex items-center justify-between gap-2">
          {/* Left: non-wrapping counter + compact tappable liquid progress dots */}
          <div className="flex min-w-0 items-center gap-2">
            <span
              aria-live="polite"
              aria-atomic="true"
              className="shrink-0 whitespace-nowrap tabular-nums text-[0.75rem] font-semibold tracking-tight text-green-900"
            >
              {paddedIndex}
              <span className="font-normal text-brand-muted/70"> / {paddedTotal}</span>
            </span>

            {showCompactDots ? (
              <div
                className={cn("flex shrink-0 items-center", denseDots ? "gap-0" : "gap-0.5")}
                role="tablist"
                aria-label={lang === "pl" ? "Wybierz kartę" : "Select slide"}
              >
                {items.map((item, idx) => {
                  const isActive = idx === activeIndex;
                  return (
                    <button
                      key={item.key ?? idx}
                      type="button"
                      role="tab"
                      aria-selected={isActive}
                      aria-label={
                        lang === "pl" ? `Przejdź do karty ${idx + 1}` : `Go to slide ${idx + 1}`
                      }
                      onClick={() => {
                        scrollToIndex(idx, { duration: 720 });
                        pauseBrieflyAfterInteraction(4800);
                      }}
                      className={cn(
                        "group inline-flex h-7 items-center focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-green-700",
                        denseDots ? "px-[3px]" : "px-1",
                      )}
                    >
                      <span
                        className={cn(
                          "relative block h-1.5 overflow-hidden rounded-full transition-[width,background-color] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)]",
                          isActive
                            ? cn(denseDots ? "w-5" : "w-7", "bg-green-700/20")
                            : "w-1.5 bg-border group-hover:bg-green-700/45",
                        )}
                      >
                        {isActive && canAutoPlay && (
                          <span
                            key={`prog-${progressCycle}-${activeIndex}`}
                            style={{ animationDuration: `${intervalMs}ms` }}
                            className="vc-liquid-progress-fill absolute inset-y-0 left-0 w-full rounded-full bg-green-700"
                          />
                        )}
                        {isActive && !canAutoPlay && !isGliding && (
                          <span
                            className={cn(
                              "absolute inset-0 rounded-full",
                              paused ? "bg-green-700/60" : "bg-green-700",
                            )}
                          />
                        )}
                        {isActive && isGliding && (
                          <span className="absolute inset-0 rounded-full bg-green-700" />
                        )}
                      </span>
                    </button>
                  );
                })}
              </div>
            ) : (
              <div className="relative h-1.5 w-16 overflow-hidden rounded-full bg-green-700/15">
                <span
                  style={{ width: `${((activeIndex + 1) / count) * 100}%` }}
                  className="block h-full rounded-full bg-green-700 transition-[width] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)]"
                />
              </div>
            )}
          </div>

          {/* Right: tactile Prev / Play-Pause / Next circular buttons */}
          <div className="flex shrink-0 items-center gap-1.5">
            <button
              type="button"
              onClick={() => {
                scrollToIndex(activeIndexRef.current - 1, { duration: 720 });
                pauseBrieflyAfterInteraction(4800);
              }}
              aria-label={lang === "pl" ? "Poprzednia karta" : "Previous slide"}
              className="inline-flex size-8 items-center justify-center rounded-full border border-border bg-white text-green-900 shadow-[0_1px_2px_rgba(18,51,43,0.04)] transition-[transform,border-color,background-color,color] duration-200 hover:border-green-700/40 hover:bg-green-50 hover:text-green-700 active:scale-92 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-green-700"
            >
              <ChevronLeft className="size-4" aria-hidden="true" />
            </button>

            {autoPlay && !prefersReduced && (
              <button
                type="button"
                onClick={() => {
                  setPaused((prev) => {
                    const next = !prev;
                    if (!next) {
                      setInteracting(false);
                      setProgressCycle((c) => c + 1);
                    }
                    return next;
                  });
                }}
                aria-label={
                  paused
                    ? lang === "pl"
                      ? "Wznów automatyczne przewijanie"
                      : "Resume auto-scrolling"
                    : lang === "pl"
                      ? "Wstrzymaj automatyczne przewijanie"
                      : "Pause auto-scrolling"
                }
                aria-pressed={paused}
                className={cn(
                  "inline-flex size-8 items-center justify-center rounded-full border transition-[transform,border-color,background-color,color] duration-200 active:scale-92 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-green-700",
                  paused
                    ? "border-border bg-white text-green-900 hover:border-green-700/40 hover:text-green-700"
                    : "border-green-700/25 bg-green-50 text-green-700 hover:border-green-700/45 hover:bg-green-100/70",
                )}
              >
                {paused ? (
                  <Play className="size-3.5 translate-x-[0.5px]" aria-hidden="true" />
                ) : (
                  <Pause className="size-3.5" aria-hidden="true" />
                )}
              </button>
            )}

            <button
              type="button"
              onClick={() => {
                scrollToIndex(activeIndexRef.current + 1, { duration: 720 });
                pauseBrieflyAfterInteraction(4800);
              }}
              aria-label={lang === "pl" ? "Następna karta" : "Next slide"}
              className="inline-flex size-8 items-center justify-center rounded-full border border-border bg-white text-green-900 shadow-[0_1px_2px_rgba(18,51,43,0.04)] transition-[transform,border-color,background-color,color] duration-200 hover:border-green-700/40 hover:bg-green-50 hover:text-green-700 active:scale-92 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-green-700"
            >
              <ChevronRight className="size-4" aria-hidden="true" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
