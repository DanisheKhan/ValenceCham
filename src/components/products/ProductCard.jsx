import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import { getProductPath } from "@/lib/catalog";
import { getLocalized, hasValue } from "@/lib/visibility";
import { useLang } from "@/i18n";

export function ProductCard({ product, showFamily = false, familyName }) {
  const lang = useLang();
  const href = getProductPath(lang, product);

  return (
    <Link
      to={href}
      className="group flex h-full flex-col justify-between rounded-2xl border border-border bg-white p-5 transition-[border-color,box-shadow,transform] duration-200 hover:-translate-y-0.5 hover:border-mint hover:shadow-[var(--shadow-soft)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-green-700"
    >
      <div>
        {showFamily && hasValue(familyName) && (
          <p className="mb-2 text-[0.7rem] font-semibold tracking-[0.08em] text-green-700 uppercase">
            {familyName}
          </p>
        )}
        <h3 className="text-[0.9375rem] font-semibold leading-snug text-green-900 transition-colors group-hover:text-green-700">
          {getLocalized(product.name, lang)}
        </h3>
        <p className="mt-2 text-sm leading-relaxed text-brand-muted">
          {getLocalized(product.application, lang)}
        </p>
      </div>
      <div className="mt-4 flex justify-end">
        <ArrowRight
          className="size-4 text-brand-muted transition-transform duration-200 group-hover:translate-x-0.5 group-hover:text-green-700"
          aria-hidden="true"
        />
      </div>
    </Link>
  );
}

/**
 * Minimal hairline list row echoing the scannable PDF product tables.
 */
export function ProductRow({ product, subtitleMeta }) {
  const lang = useLang();
  const href = getProductPath(lang, product);

  return (
    <li className="border-b border-border last:border-b-0">
      <Link
        to={href}
        className="group grid grid-cols-1 gap-1.5 py-4 transition-colors hover:bg-green-50/70 focus-visible:bg-green-50 focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-green-700 md:grid-cols-12 md:items-baseline md:gap-6 md:px-3"
      >
        <div className="md:col-span-5">
          <span className="text-[0.9375rem] font-semibold text-green-900 transition-colors group-hover:text-green-700">
            {getLocalized(product.name, lang)}
          </span>
          {hasValue(subtitleMeta) && (
            <span className="mt-0.5 block text-xs text-brand-muted">
              {subtitleMeta}
            </span>
          )}
        </div>
        <div className="text-sm leading-relaxed text-brand-muted md:col-span-6">
          {getLocalized(product.application, lang)}
        </div>
        <div className="hidden md:col-span-1 md:flex md:justify-end">
          <ArrowRight
            className="size-4 text-brand-muted transition-transform duration-200 group-hover:translate-x-0.5 group-hover:text-green-700"
            aria-hidden="true"
          />
        </div>
      </Link>
    </li>
  );
}
