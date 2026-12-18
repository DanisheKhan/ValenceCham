import { useParams } from "react-router-dom";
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
          <Button to={localePath(lang, "/contact")} variant="primary">
            {copy.industries.discussCta}
          </Button>
        }
      />

      <Section tone="white" spacing="tight">
        <div className="pb-8">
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
