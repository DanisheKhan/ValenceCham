import { Link } from "react-router-dom";
import { ArrowUpRight } from "lucide-react";
import { useReducedMotion } from "framer-motion";
import { cn } from "@/lib/utils";

/**
 * Hero product category ticker:
 * - Mobile (< sm): calm native horizontal touch-scroll rail so chips stay steady under thumbs.
 * - Tablet & Desktop (sm+): slow, serene GPU CSS marquee that pauses on hover/focus.
 */
export function InfiniteMovingCards({
  items,
  durationSeconds = 92,
  className,
}) {
  const prefersReduced = useReducedMotion();

  if (prefersReduced) {
    return (
      <ul className={cn("flex flex-wrap items-center justify-center gap-2.5 px-5 py-3", className)}>
        {items.map((item) => (
          <li key={item.to}>
            <MarqueeChip item={item} />
          </li>
        ))}
      </ul>
    );
  }

  return (
    <div className={cn("w-full", className)}>
      {/* Mobile: steady touch-scrollable rail */}
      <ul className="vc-no-scrollbar flex snap-x snap-mandatory flex-nowrap items-center gap-2 overflow-x-auto px-4 py-2.5 sm:hidden">
        {items.map((item) => (
          <li key={item.to} className="shrink-0 snap-start">
            <MarqueeChip item={item} />
          </li>
        ))}
      </ul>

      {/* Tablet & Desktop: slow serene infinite marquee */}
      <div
        style={{ "--vc-marquee-duration": `${durationSeconds}s` }}
        className="group relative hidden w-full overflow-hidden [mask-image:linear-gradient(to_right,transparent,black_8%,black_92%,transparent)] [-webkit-mask-image:linear-gradient(to_right,transparent,black_8%,black_92%,transparent)] sm:block"
      >
        <div className="vc-animate-marquee flex w-max flex-nowrap gap-3 py-3 group-hover:[animation-play-state:paused] focus-within:[animation-play-state:paused]">
          <ul className="flex shrink-0 flex-nowrap items-center gap-3">
            {items.map((item) => (
              <li key={item.to}>
                <MarqueeChip item={item} />
              </li>
            ))}
          </ul>
          <ul aria-hidden="true" className="flex shrink-0 flex-nowrap items-center gap-3">
            {items.map((item) => (
              <li key={`dup-${item.to}`}>
                <MarqueeChip item={item} tabIndex={-1} />
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}

function MarqueeChip({ item, tabIndex }) {
  return (
    <Link
      to={item.to}
      tabIndex={tabIndex}
      className="group/chip inline-flex items-center gap-2 rounded-full border border-border bg-white px-3 py-1.5 text-xs font-medium whitespace-nowrap text-green-900 transition-[border-color,background-color,color] duration-350 ease-[cubic-bezier(0.22,0.61,0.36,1)] hover:border-green-700/35 hover:bg-green-50 hover:text-green-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-green-700 sm:gap-2.5 sm:px-4 sm:py-2"
    >
      <span
        aria-hidden="true"
        className="size-1.5 rounded-full bg-mint transition-colors duration-350 group-hover/chip:bg-green-700"
      />
      <span>{item.label}</span>
      {item.count !== undefined && (
        <span className="tabular-nums text-[0.7rem] text-brand-muted">
          {item.count}
        </span>
      )}
      <ArrowUpRight
        aria-hidden="true"
        className="size-3 text-brand-muted transition-transform duration-350 ease-[cubic-bezier(0.22,0.61,0.36,1)] group-hover/chip:translate-x-0.5 group-hover/chip:-translate-y-0.5 group-hover/chip:text-green-700"
      />
    </Link>
  );
}
