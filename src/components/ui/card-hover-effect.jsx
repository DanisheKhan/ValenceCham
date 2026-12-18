import { Link } from "react-router-dom";
import { ArrowUpRight } from "lucide-react";
import { cn } from "@/lib/utils";

/**
 * Clean, velvety-smooth grid cards using Valence Chem's premium hover signature
 * (soft radial emerald corner glow, gentle float, slow arrow inversion).
 */
export function HoverEffect({ items, className, columns = 4 }) {
  const colClass =
    columns === 4
      ? "grid-cols-1 sm:grid-cols-2 lg:grid-cols-4"
      : columns === 2
        ? "grid-cols-1 md:grid-cols-2"
        : "grid-cols-1 md:grid-cols-2 lg:grid-cols-3";

  return (
    <div className={cn("grid gap-4", colClass, className)}>
      {items.map((item) => (
        <Link
          key={item.to}
          to={item.to}
          className="vc-card-interactive group flex h-full flex-col justify-between rounded-2xl p-6 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-green-700"
        >
          <div className="flex items-start justify-between gap-3">
            <h3 className="text-[0.96875rem] font-semibold leading-snug text-green-900 transition-colors duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:text-green-700">
              {item.title}
            </h3>
            <span
              aria-hidden="true"
              className="inline-flex size-8 shrink-0 items-center justify-center rounded-full border border-border bg-green-50/70 text-green-700 transition-[background-color,border-color,color] duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:border-green-700 group-hover:bg-green-700 group-hover:text-white"
            >
              <ArrowUpRight className="size-4 transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:translate-x-[1.5px] group-hover:-translate-y-[1.5px]" />
            </span>
          </div>

          {item.description && (
            <p className="mt-3 text-sm leading-relaxed text-brand-muted">
              {item.description}
            </p>
          )}

          {item.meta && (
            <div className="mt-6 flex items-center justify-between text-xs font-medium tabular-nums text-green-700">
              <span>{item.meta}</span>
            </div>
          )}
        </Link>
      ))}
    </div>
  );
}
