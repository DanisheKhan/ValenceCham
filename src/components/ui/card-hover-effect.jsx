import { useState } from "react";
import { Link } from "react-router-dom";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { ArrowUpRight } from "lucide-react";
import { cn } from "@/lib/utils";

/**
 * Adapted from Aceternity UI "card-hover-effect" registry component:
 * - Migrated motion/react -> framer-motion
 * - Re-themed to Valence Chem minimal light green + white palette
 * - Uses React Router <Link> + visible focus-visible ring + reduced-motion support
 */
export function HoverEffect({ items, className, columns = 3 }) {
  const [hoveredIndex, setHoveredIndex] = useState(null);
  const prefersReduced = useReducedMotion();

  const colClass =
    columns === 4
      ? "grid-cols-1 sm:grid-cols-2 lg:grid-cols-4"
      : columns === 2
        ? "grid-cols-1 md:grid-cols-2"
        : "grid-cols-1 md:grid-cols-2 lg:grid-cols-3";

  return (
    <div className={cn("grid gap-3", colClass, className)}>
      {items.map((item, idx) => (
        <Link
          key={item.to}
          to={item.to}
          className="group relative block h-full rounded-2xl p-1 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-green-700"
          onMouseEnter={() => setHoveredIndex(idx)}
          onMouseLeave={() => setHoveredIndex(null)}
          onFocus={() => setHoveredIndex(idx)}
          onBlur={() => setHoveredIndex(null)}
        >
          <AnimatePresence>
            {hoveredIndex === idx && !prefersReduced && (
              <motion.span
                aria-hidden="true"
                className="absolute inset-0 block rounded-2xl bg-green-50"
                layoutId="vc-hover-bg"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1, transition: { duration: 0.16 } }}
                exit={{ opacity: 0, transition: { duration: 0.16, delay: 0.08 } }}
              />
            )}
          </AnimatePresence>
          <div className="relative z-10 flex h-full flex-col justify-between rounded-[14px] border border-border bg-white p-5 transition-colors duration-200 group-hover:border-mint">
            <div>
              <div className="flex items-start justify-between gap-3">
                <h3 className="text-[0.9375rem] font-semibold leading-snug text-green-900 group-hover:text-green-700">
                  {item.title}
                </h3>
                <ArrowUpRight
                  className="mt-0.5 size-4 shrink-0 text-brand-muted transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-green-700"
                  aria-hidden="true"
                />
              </div>
              {item.description && (
                <p className="mt-2.5 text-sm leading-relaxed text-brand-muted">
                  {item.description}
                </p>
              )}
            </div>
            {item.meta && (
              <span className="mt-4 inline-flex text-xs font-medium text-green-700">
                {item.meta}
              </span>
            )}
          </div>
        </Link>
      ))}
    </div>
  );
}
