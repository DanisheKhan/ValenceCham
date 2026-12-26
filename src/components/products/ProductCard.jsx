import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import { getProductPath } from "@/lib/catalog";
import { getLocalized, hasValue } from "@/lib/visibility";
import { useLang } from "@/i18n";
import { InteractiveCard } from "@/components/ui/InteractiveCard";

export function ProductCard({ product, showFamily = false, familyName, tabIndex }) {
  const lang = useLang();
  const href = getProductPath(lang, product);

  return (
    <InteractiveCard
      as={Link}
      to={href}
      tabIndex={tabIndex}
      tilt
      className="group flex h-full flex-col justify-between rounded-2xl p-5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-green-700"
    >
      <div>
        {showFamily && hasValue(familyName) && (
          <p className="mb-2 text-[0.6875rem] font-semibold tracking-[0.08em] text-green-700 uppercase">
            {familyName}
          </p>
        )}
        <h3 className="text-[0.96875rem] font-semibold leading-snug text-green-900 transition-colors duration-200 group-hover:text-green-700">
          {getLocalized(product.name, lang)}
        </h3>
        <p className="mt-2 text-sm leading-relaxed text-brand-muted">
          {getLocalized(product.application, lang)}
        </p>
      </div>

      <div className="mt-5 flex justify-end border-t border-border/70 pt-3.5">
        <span
          aria-hidden="true"
          className="inline-flex size-7 items-center justify-center rounded-full border border-border bg-green-50/70 text-green-700 transition-[background-color,border-color,color] duration-200 group-hover:border-green-700 group-hover:bg-green-700 group-hover:text-white"
        >
          <ArrowRight className="size-3.5 transition-transform duration-200 group-hover:translate-x-px" />
        </span>
      </div>
    </InteractiveCard>
  );
}

/**
 * Clean hairline list row with left-accent hover rail and arrow nudge.
 */
export function ProductRow({ product, subtitleMeta }) {
  const lang = useLang();
  const href = getProductPath(lang, product);

  return (
    <li className="border-b border-border last:border-b-0">
      <Link
        to={href}
        className="vc-row-interactive group grid grid-cols-1 gap-1.5 rounded-lg py-4 pl-3 pr-2 focus-visible:bg-green-50 focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-green-700 md:grid-cols-12 md:items-center md:gap-6 md:px-4"
      >
        <div className="flex items-start justify-between gap-3 md:col-span-5 md:block">
          <div className="min-w-0">
            <span className="text-[0.9375rem] font-semibold text-green-900 transition-colors duration-200 group-hover:text-green-700">
              {getLocalized(product.name, lang)}
            </span>
            {hasValue(subtitleMeta) && (
              <span className="mt-0.5 block text-xs text-brand-muted">
                {subtitleMeta}
              </span>
            )}
          </div>
          <span
            aria-hidden="true"
            className="mt-0.5 inline-flex size-6 shrink-0 items-center justify-center rounded-full text-brand-muted transition-colors group-hover:text-green-700 md:hidden"
          >
            <ArrowRight className="size-3.5" />
          </span>
        </div>
        <div className="text-sm leading-relaxed text-brand-muted md:col-span-6">
          {getLocalized(product.application, lang)}
        </div>
        <div className="hidden md:col-span-1 md:flex md:justify-end">
          <span
            aria-hidden="true"
            className="inline-flex size-7 items-center justify-center rounded-full text-brand-muted transition-[background-color,color,transform] duration-200 group-hover:translate-x-0.5 group-hover:bg-green-100 group-hover:text-green-700"
          >
            <ArrowRight className="size-4" />
          </span>
        </div>
      </Link>
    </li>
  );
}
