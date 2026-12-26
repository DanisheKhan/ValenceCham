import { Link } from "react-router-dom";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import { InteractiveCard } from "@/components/ui/InteractiveCard";
import { IndustryIcon } from "@/components/ui/IndustryIcon";
import { MobileCardMarquee } from "@/components/ui/MobileCardMarquee";
import { cn } from "@/lib/utils";

function HoverCard({ item, exploreLabel, isDuplicate = false, compact = false }) {
  return (
    <InteractiveCard
      as={Link}
      to={item.to}
      tabIndex={isDuplicate ? -1 : undefined}
      tilt={!compact}
      className={cn(
        "group flex h-full flex-col justify-between rounded-2xl focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-green-700",
        compact ? "p-5" : "p-5 sm:p-6",
      )}
    >
      <div>
        <div className="flex items-start justify-between gap-3">
          {item.icon ? (
            <span className="inline-flex size-9 shrink-0 items-center justify-center rounded-xl border border-border bg-green-50 text-green-700 transition-[background-color,border-color,color,transform] duration-500 ease-[cubic-bezier(0.22,0.61,0.36,1)] group-hover:scale-[1.02] group-hover:border-green-700/20 group-hover:bg-green-100">
              <IndustryIcon name={item.icon} className="size-4" />
            </span>
          ) : (
            <span />
          )}
          <span
            aria-hidden="true"
            className="inline-flex size-8 shrink-0 items-center justify-center rounded-full border border-border bg-green-50/70 text-green-700 transition-[background-color,border-color,color] duration-500 ease-[cubic-bezier(0.22,0.61,0.36,1)] group-hover:border-green-700 group-hover:bg-green-700 group-hover:text-white"
          >
            <ArrowUpRight className="size-4 transition-transform duration-500 ease-[cubic-bezier(0.22,0.61,0.36,1)] group-hover:translate-x-[1.5px] group-hover:-translate-y-[1.5px]" />
          </span>
        </div>

        <h3 className="mt-4 text-[0.95rem] font-semibold leading-snug text-green-900 transition-colors duration-500 ease-[cubic-bezier(0.22,0.61,0.36,1)] group-hover:text-green-700 sm:mt-5 sm:text-[0.96875rem]">
          {item.title}
        </h3>

        {item.description && (
          <p className="mt-2 text-sm leading-relaxed text-brand-muted sm:mt-2.5">
            {item.description}
          </p>
        )}
      </div>

      {item.meta && (
        <div className="mt-5 flex items-center justify-between border-t border-border/70 pt-3 text-xs font-medium sm:mt-6 sm:pt-3.5">
          <span className="tabular-nums text-green-700">{item.meta}</span>
          <span className="inline-flex items-center gap-1 text-brand-muted transition-[color,transform] duration-300 group-hover:translate-x-0.5 group-hover:text-green-700">
            {exploreLabel}
            <ArrowRight className="size-3" aria-hidden="true" />
          </span>
        </div>
      )}
    </InteractiveCard>
  );
}

/**
 * Interactive grid cards with cursor-tracked radial emerald spotlight,
 * subtle desktop 3D tilt, sector icons, and animated hover cues.
 * On mobile (< md), collapses into a smooth infinite-scrolling marquee so users
 * don't have to scroll down a tall stack of 8+ cards.
 */
export function HoverEffect({
  items,
  className,
  columns = 4,
  exploreLabel = "Explore",
  mobileMarquee = true,
}) {
  const colClass =
    columns === 4
      ? "sm:grid-cols-2 lg:grid-cols-4"
      : columns === 2
        ? "md:grid-cols-2"
        : "md:grid-cols-2 lg:grid-cols-3";

  const marqueeItems = items.map((item) => ({ ...item, key: item.to }));

  return (
    <div className={className}>
      {mobileMarquee && (
        <div className="md:hidden">
          <MobileCardMarquee
            items={marqueeItems}
            autoAdvanceMs={4200}
            cardClassName="w-[74vw] max-w-[292px]"
            renderItem={(item, _idx, isDup) => (
              <HoverCard
                item={item}
                exploreLabel={exploreLabel}
                isDuplicate={isDup}
                compact
              />
            )}
          />
        </div>
      )}

      <div
        className={cn(
          mobileMarquee ? "hidden md:grid" : "grid grid-cols-1",
          "gap-4",
          colClass,
        )}
      >
        {items.map((item) => (
          <HoverCard key={item.to} item={item} exploreLabel={exploreLabel} />
        ))}
      </div>
    </div>
  );
}
