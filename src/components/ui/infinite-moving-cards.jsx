import { Link } from "react-router-dom";
import { ArrowUpRight } from "lucide-react";
import { useReducedMotion } from "framer-motion";
import { cn } from "@/lib/utils";

/**
 * Adapted from Aceternity UI "infinite-moving-cards":
 * - Pure CSS GPU marquee (no cloneNode DOM mutations)
 * - Displays real clickable industry links with product counts
 * - Pauses smoothly on hover/focus; becomes a clean wrapped row under reduced motion
 */
export function InfiniteMovingCards({
  items,
  durationSeconds = 52,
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
    <div
      style={{ "--vc-marquee-duration": `${durationSeconds}s` }}
      className={cn(
        "group relative w-full overflow-hidden [mask-image:linear-gradient(to_right,transparent,black_4%,black_96%,transparent)] [-webkit-mask-image:linear-gradient(to_right,transparent,black_4%,black_96%,transparent)] sm:[mask-image:linear-gradient(to_right,transparent,black_8%,black_92%,transparent)] sm:[-webkit-mask-image:linear-gradient(to_right,transparent,black_8%,black_92%,transparent)]",
        className,
      )}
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
  );
}

function MarqueeChip({ item, tabIndex }) {
  return (
    <Link
      to={item.to}
      tabIndex={tabIndex}
      className="group/chip inline-flex items-center gap-2 rounded-full border border-border bg-white px-3 py-1.5 text-xs font-medium whitespace-nowrap text-green-900 transition-[border-color,background-color,color,box-shadow,transform] duration-200 hover:-translate-y-px hover:border-green-700/40 hover:bg-green-50 hover:text-green-700 hover:shadow-[0_6px_16px_-10px_rgba(15,107,79,0.26)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-green-700 sm:gap-2.5 sm:px-4 sm:py-2"
    >
      <span
        aria-hidden="true"
        className="size-1.5 rounded-full bg-mint transition-colors group-hover/chip:bg-green-700"
      />
      <span>{item.label}</span>
      {item.count !== undefined && (
        <span className="tabular-nums text-[0.7rem] text-brand-muted">
          {item.count}
        </span>
      )}
      <ArrowUpRight
        aria-hidden="true"
        className="size-3 text-brand-muted transition-transform duration-200 group-hover/chip:translate-x-0.5 group-hover/chip:-translate-y-0.5 group-hover/chip:text-green-700"
      />
    </Link>
  );
}
