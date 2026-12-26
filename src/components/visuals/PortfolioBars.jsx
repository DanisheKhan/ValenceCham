import { Link } from "react-router-dom";
import { motion, useReducedMotion } from "framer-motion";
import { ArrowUpRight } from "lucide-react";
import { families } from "@/data/families";
import { getProductsByFamily, getPublishedProducts } from "@/lib/catalog";
import { getLocalized } from "@/lib/visibility";
import { localePath, useLang, useTranslations } from "@/i18n";

/**
 * Live animated proportional distribution chart computed strictly from
 * src/data/products.js. Bars grow smoothly from 0% on scroll-in with zero overflow.
 */
export function PortfolioBars() {
  const lang = useLang();
  const copy = useTranslations();
  const prefersReduced = useReducedMotion();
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
    <div className="rounded-2xl border border-border bg-white p-5 sm:p-8">
      <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-border pb-4">
        <h3 className="text-base font-semibold text-green-900">
          {lang === "pl" ? "Rozkład kategorii w ofercie" : "Portfolio distribution"}
        </h3>
        <span className="text-xs font-medium tabular-nums text-brand-muted">
          {copy.products.itemCount(total)}
        </span>
      </div>

      <ul className="mt-5 space-y-3.5">
        {rows.map((row, idx) => {
          const widthPct = Math.max(8, Math.round((row.count / maxCount) * 100));
          return (
            <li key={row.slug}>
              <Link
                to={localePath(lang, `/products/${row.slug}`)}
                className="vc-row-interactive group block rounded-lg px-2.5 py-2 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-green-700"
              >
                <div className="flex items-start justify-between gap-3 text-sm sm:items-center sm:gap-4">
                  <span className="min-w-0 font-medium leading-snug text-green-900 transition-colors duration-300 group-hover:text-green-700">
                    {row.name}
                  </span>
                  <span className="inline-flex shrink-0 items-center gap-2 text-xs font-semibold tabular-nums text-green-700">
                    <span className="text-[0.6875rem] font-medium text-brand-muted">
                      {row.pct}%
                    </span>
                    <span>{row.count}</span>
                    <ArrowUpRight
                      aria-hidden="true"
                      className="size-3.5 opacity-60 transition-all duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:opacity-100"
                    />
                  </span>
                </div>
                <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-green-50">
                  <motion.div
                    initial={prefersReduced ? { width: `${widthPct}%` } : { width: "0%" }}
                    whileInView={{ width: `${widthPct}%` }}
                    viewport={{ once: true, amount: "some" }}
                    transition={{
                      duration: 0.78,
                      delay: idx * 0.06,
                      ease: [0.16, 1, 0.3, 1],
                    }}
                    className="h-full rounded-full bg-gradient-to-r from-mint to-green-700 transition-all duration-300 group-hover:brightness-95"
                  />
                </div>
              </Link>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
