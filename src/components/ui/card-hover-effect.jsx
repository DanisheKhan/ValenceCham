import { Link } from "react-router-dom";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import { InteractiveCard } from "@/components/ui/InteractiveCard";
import { IndustryIcon } from "@/components/ui/IndustryIcon";
import { cn } from "@/lib/utils";

/**
 * Interactive grid cards with cursor-tracked radial emerald spotlight,
 * subtle desktop 3D tilt, sector icons, and animated hover cues.
 */
export function HoverEffect({ items, className, columns = 4, exploreLabel = "Explore" }) {
  const colClass =
    columns === 4
      ? "grid-cols-1 sm:grid-cols-2 lg:grid-cols-4"
      : columns === 2
        ? "grid-cols-1 md:grid-cols-2"
        : "grid-cols-1 md:grid-cols-2 lg:grid-cols-3";

  return (
    <div className={cn("grid gap-4", colClass, className)}>
      {items.map((item) => (
        <InteractiveCard
          key={item.to}
          as={Link}
          to={item.to}
          tilt
          className="group flex h-full flex-col justify-between rounded-2xl p-6 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-green-700"
        >
          <div>
            <div className="flex items-start justify-between gap-3">
              {item.icon ? (
                <span className="inline-flex size-9 shrink-0 items-center justify-center rounded-xl border border-border bg-green-50 text-green-700 transition-[background-color,border-color,color,transform] duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-105 group-hover:border-green-700/20 group-hover:bg-green-100">
                  <IndustryIcon name={item.icon} className="size-4" />
                </span>
              ) : (
                <span />
              )}
              <span
                aria-hidden="true"
                className="inline-flex size-8 shrink-0 items-center justify-center rounded-full border border-border bg-green-50/70 text-green-700 transition-[background-color,border-color,color] duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:border-green-700 group-hover:bg-green-700 group-hover:text-white"
              >
                <ArrowUpRight className="size-4 transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:translate-x-[1.5px] group-hover:-translate-y-[1.5px]" />
              </span>
            </div>

            <h3 className="mt-5 text-[0.96875rem] font-semibold leading-snug text-green-900 transition-colors duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:text-green-700">
              {item.title}
            </h3>

            {item.description && (
              <p className="mt-2.5 text-sm leading-relaxed text-brand-muted">
                {item.description}
              </p>
            )}
          </div>

          {item.meta && (
            <div className="mt-6 flex items-center justify-between border-t border-border/70 pt-3.5 text-xs font-medium">
              <span className="tabular-nums text-green-700">{item.meta}</span>
              <span className="inline-flex items-center gap-1 text-brand-muted transition-[color,transform] duration-300 group-hover:translate-x-0.5 group-hover:text-green-700">
                {exploreLabel}
                <ArrowRight className="size-3" aria-hidden="true" />
              </span>
            </div>
          )}
        </InteractiveCard>
      ))}
    </div>
  );
}
