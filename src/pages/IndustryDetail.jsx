import { Link, useParams } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import {
  getFamilyBySlug,
  getIndustryBySlug,
  getProductsByIndustry,
} from "@/lib/catalog";
import { getLocalized } from "@/lib/visibility";
import { localePath, useLang, useTranslations } from "@/i18n";
import { SEO } from "@/components/seo/SEO";
import { PageHeader } from "@/components/layout/PageHeader";
import { Section } from "@/components/ui/Section";
import { Button } from "@/components/ui/Button";
import { IndustryIcon } from "@/components/ui/IndustryIcon";
import { ProductRow } from "@/components/products/ProductCard";
import { NotFound } from "./NotFound";

export function IndustryDetail() {
  const { industrySlug } = useParams();
  const lang = useLang();
  const copy = useTranslations();

  const industry = getIndustryBySlug(industrySlug);
  if (!industry) return <NotFound />;

  const industryName = getLocalized(industry.name, lang);
  const prompt = getLocalized(industry.prompt, lang);
  const industryProducts = getProductsByIndustry(industry.slug);

  // Proportional breakdown across product families serving this industry
  const familyBreakdownMap = new Map();
  industryProducts.forEach((p) => {
    familyBreakdownMap.set(p.family, (familyBreakdownMap.get(p.family) ?? 0) + 1);
  });
  const familyBreakdown = [...familyBreakdownMap.entries()]
    .map(([slug, count]) => ({
      family: getFamilyBySlug(slug),
      count,
    }))
    .filter((entry) => entry.family)
    .sort((a, b) => b.count - a.count);

  const briefFields = industry.briefFields ?? [];

  return (
    <>
      <SEO
        title={`${industryName} — ${copy.productDetail.titleSuffix}`}
        description={prompt}
      />

      <PageHeader
        title={industryName}
        description={prompt}
        subtitle={copy.products.itemCount(industryProducts.length)}
        breadcrumbs={[
          { label: copy.nav.home, to: localePath(lang), ariaLabel: copy.nav.breadcrumbLabel },
          { label: copy.nav.industries, to: localePath(lang, "/products?view=industry") },
          { label: industryName },
        ]}
        actions={
          <Button
            to={localePath(lang, `/contact?industry=${encodeURIComponent(industry.slug)}`)}
            variant="primary"
            className="w-full rounded-full sm:w-auto"
          >
            {copy.industries.discussCta}
          </Button>
        }
      >
        {/* Interactive brief chips — horizontal touch-scroll rail on mobile */}
        {briefFields.length > 0 && (
          <div className="mt-5 flex flex-col gap-2 sm:mt-6 sm:flex-row sm:flex-wrap sm:items-center">
            <span className="inline-flex shrink-0 items-center gap-1.5 text-xs font-semibold text-green-700">
              <IndustryIcon name={industry.icon} className="size-3.5" />
              {lang === "pl" ? "Przydatne w zapytaniu:" : "Helpful in your brief:"}
            </span>
            <div className="vc-no-scrollbar -mx-4 flex flex-nowrap items-center gap-2 overflow-x-auto px-4 pb-1 sm:mx-0 sm:flex-wrap sm:overflow-visible sm:px-0 sm:pb-0">
              {briefFields.map((chip) => {
                const label = getLocalized(chip, lang);
                return (
                  <Link
                    key={label}
                    to={localePath(
                      lang,
                      `/contact?industry=${encodeURIComponent(industry.slug)}&topic=${encodeURIComponent(label)}`,
                    )}
                    className="inline-flex shrink-0 items-center gap-1 rounded-full border border-border bg-white px-3 py-1 text-xs font-medium whitespace-nowrap text-green-900 transition-colors duration-350 hover:border-green-700 hover:bg-green-700 hover:text-white"
                  >
                    {label}
                    <ArrowRight className="size-3 opacity-70" aria-hidden="true" />
                  </Link>
                );
              })}
            </div>
          </div>
        )}
      </PageHeader>

      <Section tone="white" spacing="tight">
        <div className="pb-8">
          {familyBreakdown.length > 1 && (
            <div className="mb-8 flex flex-wrap items-center gap-2 rounded-2xl border border-border bg-green-50/60 px-4 py-3.5">
              <span className="mr-1 text-xs font-semibold text-green-700">
                {lang === "pl" ? "Grupy produktów:" : "Connected families:"}
              </span>
              {familyBreakdown.map(({ family, count }) => (
                <Link
                  key={family.slug}
                  to={localePath(lang, `/products/${family.slug}`)}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-border bg-white px-3 py-1 text-xs font-medium text-green-900 transition-colors duration-350 hover:border-green-700 hover:text-green-700"
                >
                  <span>{getLocalized(family.name, lang)}</span>
                  <span className="tabular-nums text-green-700">{count}</span>
                </Link>
              ))}
            </div>
          )}

          <h2 className="mb-4 text-lg font-semibold text-green-900">
            {copy.industries.productsHeading}
          </h2>
          <div className="hidden border-b border-green-700/25 px-4 pb-3 text-xs font-semibold tracking-[0.08em] text-green-700 uppercase md:grid md:grid-cols-12 md:gap-6">
            <span className="md:col-span-5">{copy.industries.categoryHeader}</span>
            <span className="md:col-span-7">{copy.industries.applicationHeader}</span>
          </div>
          <ul className="border-t border-border md:border-t-0">
            {industryProducts.map((product) => {
              const family = getFamilyBySlug(product.family);
              return (
                <ProductRow
                  key={product.slug}
                  product={product}
                  subtitleMeta={family ? getLocalized(family.name, lang) : undefined}
                />
              );
            })}
          </ul>
        </div>
      </Section>
    </>
  );
}
