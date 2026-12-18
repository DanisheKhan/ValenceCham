import { Link } from "react-router-dom";
import { ArrowUpRight } from "lucide-react";
import { families } from "@/data/families";
import { getProductsByFamily, getPublishedProducts } from "@/lib/catalog";
import { getLocalized } from "@/lib/visibility";
import { localePath, useLang, useTranslations } from "@/i18n";

/**
 * Live proportional distribution chart computed strictly from src/data/products.js.
 * Shows the real share of catalog categories in each of the 6 product families.
 */
export function PortfolioBars() {
  const lang = useLang();
  const copy = useTranslations();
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
    <div className="rounded-2xl border border-border bg-white p-6 sm:p-8">
      <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-border pb-4">
        <h3 className="text-base font-semibold text-green-900">
          {lang === "pl" ? "Rozkład kategorii w ofercie" : "Portfolio distribution"}
        </h3>
        <span className="text-xs font-medium tabular-nums text-brand-muted">
          {copy.products.itemCount(total)}
        </span>
      </div>

      <ul className="mt-5 space-y-4">
        {rows.map((row) => {
          const widthPct = Math.max(8, Math.round((row.count / maxCount) * 100));
          return (
            <li key={row.slug}>
              <Link
                to={localePath(lang, `/products/${row.slug}`)}
                className="vc-row-interactive group block rounded-lg px-2.5 py-2 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-green-700"
              >
                <div className="flex items-center justify-between gap-4 text-sm">
                  <span className="truncate font-medium text-green-900 transition-colors duration-300 group-hover:text-green-700">
                    {row.name}
                  </span>
                  <span className="inline-flex shrink-0 items-center gap-1.5 text-xs font-semibold tabular-nums text-green-700">
                    <span>{row.count}</span>
                    <ArrowUpRight
                      aria-hidden="true"
                      className="size-3.5 opacity-60 transition-all duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:opacity-100"
                    />
                  </span>
                </div>
                <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-green-50">
                  <div
                    style={{ width: `${widthPct}%` }}
                    className="h-full rounded-full bg-gradient-to-r from-mint to-green-700 transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] origin-left group-hover:scale-x-[1.03]"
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
