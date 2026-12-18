import { Link } from "react-router-dom";
import { ArrowUpRight } from "lucide-react";
import { getProductsByFamily } from "@/lib/catalog";
import { getLocalized } from "@/lib/visibility";
import { localePath, useLang, useTranslations } from "@/i18n";

export function FamilyCard({ family }) {
  const lang = useLang();
  const copy = useTranslations();
  const count = getProductsByFamily(family.slug).length;

  return (
    <Link
      to={localePath(lang, `/products/${family.slug}`)}
      className="vc-card-interactive group flex h-full flex-col justify-between rounded-2xl p-6 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-green-700"
    >
      <div>
        <div className="flex items-start justify-between gap-3">
          <h3 className="text-lg font-semibold leading-snug text-green-900 transition-colors duration-200 group-hover:text-green-700">
            {getLocalized(family.name, lang)}
          </h3>
          <span
            aria-hidden="true"
            className="inline-flex size-8 shrink-0 items-center justify-center rounded-full border border-border bg-green-50/70 text-green-700 transition-[background-color,border-color,color] duration-200 group-hover:border-green-700 group-hover:bg-green-700 group-hover:text-white"
          >
            <ArrowUpRight className="size-4 transition-transform duration-200 group-hover:translate-x-px group-hover:-translate-y-px" />
          </span>
        </div>
        <p className="mt-3 text-sm leading-relaxed text-brand-muted">
          {getLocalized(family.description, lang)}
        </p>
      </div>
      <div className="mt-6 flex items-center justify-between border-t border-border/80 pt-4 text-xs font-medium text-green-700">
        <span className="tabular-nums">{copy.products.itemCount(count)}</span>
        <span className="transition-transform duration-200 group-hover:translate-x-0.5">
          {copy.products.viewFamily}
        </span>
      </div>
    </Link>
  );
}
