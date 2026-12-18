import { useEffect, useRef } from "react";
import { useReducedMotion } from "framer-motion";
import { cn } from "@/lib/utils";

/**
 * Adapted from Aceternity UI "dotted-glow-background":
 * - Light-only Valence green/mint palette (dark mode detection removed)
 * - Soft, airy chemistry-lattice dot shimmer on hero background
 * - Draws a single static frame when prefers-reduced-motion is enabled
 * - Pauses animation when scrolled off-screen via IntersectionObserver
 */
export function DottedGlowBackground({
  className,
  gap = 28,
  radius = 1.4,
  color = "rgba(15, 107, 79, 0.16)",
  glowColor = "rgba(115, 228, 191, 0.72)",
  opacity = 0.85,
  speedMin = 0.25,
  speedMax = 0.65,
  speedScale = 0.85,
}) {
  const canvasRef = useRef(null);
  const containerRef = useRef(null);
  const prefersReduced = useReducedMotion();

  useEffect(() => {
    const el = canvasRef.current;
    const container = containerRef.current;
    if (!el || !container) return;

    const ctx = el.getContext("2d");
    if (!ctx) return;

    let raf = 0;
    let stopped = false;
    let isVisible = true;
    const dpr = Math.min(Math.max(1, window.devicePixelRatio || 1), 2);
    let dots = [];

    const resize = () => {
      const { width, height } = container.getBoundingClientRect();
      el.width = Math.max(1, Math.floor(width * dpr));
      el.height = Math.max(1, Math.floor(height * dpr));
      el.style.width = `${Math.floor(width)}px`;
      el.style.height = `${Math.floor(height)}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    const regenDots = () => {
      dots = [];
      const { width, height } = container.getBoundingClientRect();
      const cols = Math.ceil(width / gap) + 2;
      const rows = Math.ceil(height / gap) + 2;
      const span = Math.max(speedMax - speedMin, 0);
      for (let i = -1; i < cols; i++) {
        for (let j = -1; j < rows; j++) {
          const x = i * gap + (j % 2 === 0 ? 0 : gap * 0.5);
          const y = j * gap;
          // Deterministic phase scatter so dots shimmer organically
          const seed = Math.abs(Math.sin(i * 12.9898 + j * 78.233) * 43758.5453) % 1;
          const phase = seed * Math.PI * 2;
          const speed = speedMin + seed * span;
          dots.push({ x, y, phase, speed });
        }
      }
    };

    const drawFrame = (now) => {
      const { width, height } = container.getBoundingClientRect();
      ctx.clearRect(0, 0, width, height);
      ctx.save();
      ctx.fillStyle = color;

      const time = (now / 1000) * Math.max(speedScale, 0);
      for (let i = 0; i < dots.length; i++) {
        const d = dots[i];
        const mod = (time * d.speed + d.phase) % 2;
        const lin = mod < 1 ? mod : 2 - mod;
        const a = 0.25 + 0.6 * lin;

        if (!prefersReduced && a > 0.68) {
          const glow = (a - 0.68) / 0.32;
          ctx.shadowColor = glowColor;
          ctx.shadowBlur = 7 * glow;
          ctx.fillStyle = "rgba(15, 107, 79, 0.38)";
        } else {
          ctx.shadowColor = "transparent";
          ctx.shadowBlur = 0;
          ctx.fillStyle = color;
        }

        ctx.globalAlpha = prefersReduced ? 0.55 * opacity : a * opacity;
        ctx.beginPath();
        ctx.arc(d.x, d.y, radius, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    };

    const loop = (now) => {
      if (stopped) return;
      if (isVisible) drawFrame(now);
      raf = requestAnimationFrame(loop);
    };

    const ro = new ResizeObserver(() => {
      resize();
      regenDots();
      drawFrame(performance.now());
    });
    ro.observe(container);

    const observer = new IntersectionObserver(
      (entries) => {
        isVisible = entries[0]?.isIntersecting ?? true;
      },
      { threshold: 0.05 },
    );
    observer.observe(container);

    resize();
    regenDots();
    drawFrame(performance.now());

    if (!prefersReduced) {
      raf = requestAnimationFrame(loop);
    }

    return () => {
      stopped = true;
      if (raf) cancelAnimationFrame(raf);
      observer.disconnect();
      ro.disconnect();
    };
  }, [color, gap, glowColor, opacity, prefersReduced, radius, speedMax, speedMin, speedScale]);

  return (
    <div
      ref={containerRef}
      aria-hidden="true"
      className={cn("pointer-events-none absolute inset-0 overflow-hidden", className)}
    >
      <canvas ref={canvasRef} className="block h-full w-full" />
    </div>
  );
}
