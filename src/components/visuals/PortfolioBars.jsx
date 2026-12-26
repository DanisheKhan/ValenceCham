import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { motion, useInView, useReducedMotion } from "framer-motion";
import { ArrowUpRight } from "lucide-react";
import { families } from "@/data/families";
import { getProductsByFamily, getPublishedProducts } from "@/lib/catalog";
import { getLocalized } from "@/lib/visibility";
import { localePath, useLang, useTranslations } from "@/i18n";
import { FLUENT_EASE, MOTION_DURATION } from "@/lib/motion";

/**
 * Lightweight count-up integer synced to each bar's GPU scaleX reveal.
 */
function SyncedMetric({ value, active, delayMs = 0, suffix = "" }) {
  const prefersReduced = useReducedMotion();
  const [display, setDisplay] = useState(prefersReduced ? value : 0);

  useEffect(() => {
    if (prefersReduced) {
      queueMicrotask(() => setDisplay(value));
      return undefined;
    }
    if (!active) return undefined;

    let raf = 0;
    let startTime = 0;
    const duration = 950;
    const timer = window.setTimeout(() => {
      const tick = (now) => {
        if (!startTime) startTime = now;
        const t = Math.min(1, (now - startTime) / duration);
        // Smooth easeOutCubic matching bar settle
        const eased = 1 - Math.pow(1 - t, 3);
        setDisplay(Math.round(value * eased));
        if (t < 1) raf = requestAnimationFrame(tick);
      };
      raf = requestAnimationFrame(tick);
    }, delayMs);

    return () => {
      window.clearTimeout(timer);
      if (raf) cancelAnimationFrame(raf);
    };
  }, [active, delayMs, prefersReduced, value]);

  return (
    <span>
      {display}
      {suffix}
    </span>
  );
}

/**
 * Live animated proportional distribution chart computed strictly from
 * src/data/products.js.
 * - Uses GPU-composited scaleX (zero layout thrash, zero CSS transition conflicts).
 * - Waits until meaningfully visible in view before animating bars, numbers & sheen.
 * - Clean hairline-divided Swiss report layout on mobile with crisp 2-line readability.
 */
export function PortfolioBars() {
  const lang = useLang();
  const copy = useTranslations();
  const prefersReduced = useReducedMotion();
  const containerRef = useRef(null);
  const inView = useInView(containerRef, { once: true, amount: 0.25 });
  const [hoveredSlug, setHoveredSlug] = useState(null);

  const total = getPublishedProducts().length || 1;

  const rows = families
    .map((family) => {
      const count = getProductsByFamily(family.slug).length;
      return {
        slug: family.slug,
        name: getLocalized(family.name, lang),
        count,
        pct: Math.round((count / total) * 100),
      };
    })
    .sort((a, b) => b.count - a.count);

  const maxCount = Math.max(...rows.map((r) => r.count), 1);

  return (
    <div
      ref={containerRef}
      className="rounded-2xl border border-border bg-white p-4 shadow-[0_10px_30px_-24px_rgba(15,107,79,0.2)] sm:p-7 lg:p-8"
    >
      {/* Header */}
      <div className="flex items-baseline justify-between gap-3 border-b border-border/80 pb-3.5 sm:pb-4">
        <div className="min-w-0">
          <h3 className="text-[0.95rem] font-semibold tracking-[-0.018em] text-green-900 sm:text-base">
            {lang === "pl" ? "Rozkład kategorii w ofercie" : "Portfolio distribution"}
          </h3>
        </div>
        <span className="shrink-0 whitespace-nowrap rounded-full bg-green-50 px-2.5 py-0.5 text-[0.7rem] font-semibold tabular-nums text-green-700 ring-1 ring-inset ring-border/80">
          {copy.products.itemCount(total)}
        </span>
      </div>

      {/* Bars list */}
      <ul
        className="mt-1 divide-y divide-border/55 sm:mt-4 sm:space-y-1.5 sm:divide-y-0"
        onMouseLeave={() => setHoveredSlug(null)}
      >
        {rows.map((row, idx) => {
          const widthPct = Math.max(8, Math.round((row.count / maxCount) * 100));
          const isDimmed = hoveredSlug !== null && hoveredSlug !== row.slug;
          const isActive = hoveredSlug === row.slug;
          const delaySec = idx * 0.1;

          return (
            <motion.li
              key={row.slug}
              initial={prefersReduced ? false : { opacity: 0, y: 6 }}
              animate={inView || prefersReduced ? { opacity: 1, y: 0 } : { opacity: 0, y: 6 }}
              transition={{ duration: 0.65, delay: delaySec, ease: FLUENT_EASE }}
              className="py-3 first:pt-3.5 last:pb-1 sm:py-0"
            >
              <Link
                to={localePath(lang, `/products/${row.slug}`)}
                onMouseEnter={() => setHoveredSlug(row.slug)}
                onFocus={() => setHoveredSlug(row.slug)}
                onBlur={() => setHoveredSlug(null)}
                className={`vc-row-interactive group block rounded-lg px-1.5 py-1 transition-opacity duration-200 sm:px-2.5 sm:py-2 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-green-700 ${
                  isDimmed ? "opacity-55" : "opacity-100"
                }`}
              >
                <div className="flex items-start justify-between gap-2.5 sm:items-center sm:gap-4">
                  <span
                    className="min-w-0 text-[0.84rem] leading-[1.32] font-medium text-green-900 transition-colors duration-200 group-hover:text-green-700 sm:text-sm sm:leading-snug"
                  >
                    {row.name}
                  </span>
                  <span className="inline-flex shrink-0 items-center gap-1.5 pt-px text-xs font-semibold tabular-nums text-green-700 sm:gap-2 sm:pt-0">
                    <span className="text-[0.6875rem] font-medium text-brand-muted">
                      <SyncedMetric
                        value={row.pct}
                        active={inView}
                        delayMs={Math.round(delaySec * 1000)}
                        suffix="%"
                      />
                    </span>
                    <span className="min-w-[1.25rem] text-right text-[0.8125rem] font-semibold text-green-900 group-hover:text-green-700 sm:text-xs sm:text-green-700">
                      <SyncedMetric
                        value={row.count}
                        active={inView}
                        delayMs={Math.round(delaySec * 1000)}
                      />
                    </span>
                    <ArrowUpRight
                      aria-hidden="true"
                      className="size-3.5 text-green-700/60 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-green-700"
                    />
                  </span>
                </div>

                {/* GPU-composited scaleX track (zero layout thrash) */}
                <div className="relative mt-2 h-2.5 w-full overflow-hidden rounded-full bg-green-50 ring-1 ring-inset ring-green-900/5 sm:h-2">
                  <motion.div
                    initial={prefersReduced ? { scaleX: 1 } : { scaleX: 0 }}
                    animate={inView || prefersReduced ? { scaleX: 1 } : { scaleX: 0 }}
                    transition={
                      prefersReduced
                        ? { duration: 0 }
                        : {
                            duration: MOTION_DURATION.chart,
                            delay: delaySec,
                            ease: FLUENT_EASE,
                          }
                    }
                    style={{
                      width: `${widthPct}%`,
                      transformOrigin: "left center",
                      willChange: "transform",
                    }}
                    className="relative h-full overflow-hidden rounded-full bg-gradient-to-r from-mint via-[#2DA882] to-green-700"
                  >
                    {/* Subtle one-shot light sheen sweeping across each settled bar */}
                    {!prefersReduced && inView && (
                      <motion.span
                        aria-hidden="true"
                        initial={{ x: "-110%" }}
                        animate={{ x: "140%" }}
                        transition={{
                          duration: 1.2,
                          delay: delaySec + 0.65,
                          ease: FLUENT_EASE,
                        }}
                        className="pointer-events-none absolute inset-y-0 left-0 w-1/2 bg-gradient-to-r from-transparent via-white/35 to-transparent"
                      />
                    )}
                    {/* Extra clarity glow when hovering/focusing a specific row */}
                    <span
                      aria-hidden="true"
                      className={`pointer-events-none absolute inset-0 rounded-full bg-white/15 transition-opacity duration-200 ${
                        isActive ? "opacity-100" : "opacity-0"
                      }`}
                    />
                  </motion.div>
                </div>
              </Link>
            </motion.li>
          );
        })}
      </ul>
    </div>
  );
}
