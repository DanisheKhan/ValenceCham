import { Link, useParams } from "react-router-dom";
import { ChevronRight } from "lucide-react";
import {
  getFamilyBySlug,
  getIndustryBySlug,
  getProductsByIndustry,
} from "@/lib/catalog";
import { getLocalized } from "@/lib/visibility";
import { localePath, useLang, useTranslations } from "@/i18n";
import { SEO } from "@/components/seo/SEO";
import { Section } from "@/components/ui/Section";
import { Button } from "@/components/ui/Button";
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

  return (
    <>
      <SEO
        title={`${industryName} — ${copy.productDetail.titleSuffix}`}
        description={prompt}
      />

      <Section tone="white" spacing="hero">
        <nav aria-label={copy.nav.breadcrumbLabel} className="mb-8">
          <ol className="flex flex-wrap items-center gap-1.5 text-xs text-brand-muted">
            <li>
              <Link to={localePath(lang)} className="hover:text-green-700">
                {copy.nav.home}
              </Link>
            </li>
            <ChevronRight className="size-3.5" aria-hidden="true" />
            <li>
              <Link
                to={localePath(lang, "/industries")}
                className="hover:text-green-700"
              >
                {copy.nav.industries}
              </Link>
            </li>
            <ChevronRight className="size-3.5" aria-hidden="true" />
            <li aria-current="page" className="font-medium text-green-900">
              {industryName}
            </li>
          </ol>
        </nav>

        <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
          <div className="max-w-3xl">
            <h1 className="text-3xl font-bold tracking-[-0.03em] text-green-900 sm:text-4xl">
              {industryName}
            </h1>
            <p className="mt-4 text-base leading-relaxed text-brand-muted">
              {prompt}
            </p>
          </div>
          <Button
            to={localePath(lang, "/contact")}
            variant="primary"
            className="w-fit shrink-0"
          >
            {copy.industries.discussCta}
          </Button>
        </div>

        <div className="mt-12">
          <h2 className="mb-4 text-lg font-semibold text-green-900">
            {copy.industries.productsHeading}
          </h2>
          <div className="hidden border-b border-green-700/25 px-3 pb-3 text-xs font-semibold tracking-[0.08em] text-green-700 uppercase md:grid md:grid-cols-12 md:gap-6">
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
