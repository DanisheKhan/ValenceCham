import { Link } from "react-router-dom";
import { ArrowUpRight } from "lucide-react";
import { getProductsByFamily } from "@/lib/catalog";
import { getLocalized } from "@/lib/visibility";
import { localePath, useLang, useTranslations } from "@/i18n";
import { GlowingEffect } from "@/components/ui/glowing-effect";

export function FamilyCard({ family }) {
  const lang = useLang();
  const copy = useTranslations();
  const count = getProductsByFamily(family.slug).length;

  return (
    <div className="relative h-full rounded-2xl">
      <GlowingEffect spread={36} proximity={64} inactiveZone={0.5} borderWidth={1.5} />
      <Link
        to={localePath(lang, `/products/${family.slug}`)}
        className="group relative z-10 flex h-full flex-col justify-between rounded-2xl border border-border bg-white p-6 transition-[border-color,box-shadow,transform] duration-300 ease-out hover:-translate-y-0.5 hover:border-mint/80 hover:shadow-[var(--shadow-soft)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-green-700"
      >
        <div>
          <div className="flex items-start justify-between gap-3">
            <h3 className="text-lg font-semibold leading-snug text-green-900 transition-colors group-hover:text-green-700">
              {getLocalized(family.name, lang)}
            </h3>
            <ArrowUpRight
              className="mt-1 size-4 shrink-0 text-brand-muted transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-green-700"
              aria-hidden="true"
            />
          </div>
          <p className="mt-3 text-sm leading-relaxed text-brand-muted">
            {getLocalized(family.description, lang)}
          </p>
        </div>
        <div className="mt-6 flex items-center justify-between border-t border-border pt-4 text-xs font-medium text-green-700">
          <span className="tabular-nums">{copy.products.itemCount(count)}</span>
          <span>{copy.products.viewFamily}</span>
        </div>
      </Link>
    </div>
  );
}
