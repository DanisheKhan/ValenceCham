import { Link, useParams } from "react-router-dom";
import { ChevronRight, ArrowLeft } from "lucide-react";
import {
  getFamilyBySlug,
  getIndustryBySlug,
  getProductBySlugs,
} from "@/lib/catalog";
import { getLocalized, hasItems, hasValue } from "@/lib/visibility";
import { localePath, useLang, useTranslations } from "@/i18n";
import { SEO } from "@/components/seo/SEO";
import { Section } from "@/components/ui/Section";
import { Button } from "@/components/ui/Button";
import { ProductSpecs } from "@/components/products/ProductSpecs";
import { DocsList } from "@/components/products/DocsList";
import { GlowingEffect } from "@/components/ui/glowing-effect";
import { NotFound } from "./NotFound";

export function ProductDetail() {
  const { familySlug, productSlug } = useParams();
  const lang = useLang();
  const copy = useTranslations();

  const product = getProductBySlugs(familySlug, productSlug);
  const family = getFamilyBySlug(familySlug);
  if (!product || !family) return <NotFound />;

  const productName = getLocalized(product.name, lang);
  const familyName = getLocalized(family.name, lang);
  const application = getLocalized(product.application, lang);
  const relatedIndustries = product.industries
    .map((slug) => getIndustryBySlug(slug))
    .filter(Boolean);

  const hasGrade = hasValue(product.grade);
  const ctaHref = hasGrade
    ? localePath(lang, `/contact?product=${encodeURIComponent(product.slug)}`)
    : localePath(
        lang,
        `/contact?family=${encodeURIComponent(family.slug)}&product=${encodeURIComponent(product.slug)}`,
      );
  const ctaLabel = hasGrade
    ? copy.productDetail.requestQuote
    : copy.productDetail.discussApplication;

  const metaFields = [
    { label: copy.productDetail.gradeLabel, value: getLocalized(product.grade, lang) },
    { label: copy.productDetail.applicationLabel, value: application },
    {
      label: copy.productDetail.manufacturerLabel,
      value: getLocalized(product.manufacturer, lang),
    },
    {
      label: copy.productDetail.originLabel,
      value: getLocalized(product.countryOfOrigin, lang),
    },
    {
      label: copy.productDetail.packagingLabel,
      value: getLocalized(product.packaging, lang),
    },
    {
      label: copy.productDetail.availabilityLabel,
      value: getLocalized(product.availability, lang),
    },
  ].filter((field) => hasValue(field.value));

  return (
    <>
      <SEO
        title={`${productName} — ${copy.productDetail.titleSuffix}`}
        description={application}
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
                to={localePath(lang, "/products")}
                className="hover:text-green-700"
              >
                {copy.nav.products}
              </Link>
            </li>
            <ChevronRight className="size-3.5" aria-hidden="true" />
            <li>
              <Link
                to={localePath(lang, `/products/${family.slug}`)}
                className="hover:text-green-700"
              >
                {familyName}
              </Link>
            </li>
            <ChevronRight className="size-3.5" aria-hidden="true" />
            <li aria-current="page" className="font-medium text-green-900">
              {productName}
            </li>
          </ol>
        </nav>

        <div className="grid grid-cols-1 gap-12 lg:grid-cols-12">
          {/* Primary product content */}
          <div className="lg:col-span-8">
            <p className="text-xs font-semibold tracking-[0.12em] text-green-700 uppercase">
              {familyName}
            </p>
            <h1 className="mt-2.5 text-3xl font-bold tracking-[-0.03em] text-green-900 sm:text-4xl">
              {productName}
            </h1>

            {/* Only non-empty fields render */}
            {hasItems(metaFields) && (
              <dl className="mt-8 divide-y divide-border border-y border-border">
                {metaFields.map((field) => (
                  <div
                    key={field.label}
                    className="grid grid-cols-1 gap-1 py-4 sm:grid-cols-3 sm:gap-6"
                  >
                    <dt className="text-sm font-medium text-brand-muted">
                      {field.label}
                    </dt>
                    <dd className="text-sm leading-relaxed text-green-900 sm:col-span-2">
                      {field.value}
                    </dd>
                  </div>
                ))}
              </dl>
            )}

            <ProductSpecs properties={product.properties} />

            {hasItems(product.documents) && (
              <div className="mt-10">
                <DocsList
                  documents={product.documents}
                  heading={copy.productDetail.docsHeading}
                />
              </div>
            )}

            {/* Always-visible commercial & regulatory note (full 2 sentences from Offer PDF) */}
            <aside className="mt-10 rounded-2xl border border-border bg-green-50 p-5 sm:p-6">
              <h2 className="text-xs font-semibold tracking-[0.08em] text-green-700 uppercase">
                {copy.productDetail.regulatoryNoteHeading}
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-green-900">
                {copy.productDetail.regulatoryNote}
              </p>
            </aside>

            <div className="mt-8">
              <Link
                to={localePath(lang, `/products/${family.slug}`)}
                className="inline-flex items-center gap-1.5 text-sm font-medium text-green-700 transition-colors hover:text-green-800 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-green-700"
              >
                <ArrowLeft className="size-4" aria-hidden="true" />
                {copy.productDetail.backToFamily}
              </Link>
            </div>
          </div>

          {/* Right sidebar: action + linked industries */}
          <aside className="space-y-6 lg:col-span-4">
            <div className="relative rounded-2xl">
              <GlowingEffect spread={36} proximity={64} borderWidth={1.5} />
              <div className="relative z-10 rounded-2xl border border-border bg-white p-6">
              <Button to={ctaHref} variant="primary" size="lg" className="w-full">
                {ctaLabel}
              </Button>

              {hasItems(relatedIndustries) && (
                <div className="mt-6 border-t border-border pt-5">
                  <h2 className="text-xs font-semibold tracking-[0.1em] text-green-700 uppercase">
                    {copy.productDetail.industriesHeading}
                  </h2>
                  <ul className="mt-3 flex flex-wrap gap-2">
                    {relatedIndustries.map((industry) => (
                      <li key={industry.slug}>
                        <Link
                          to={localePath(lang, `/industries/${industry.slug}`)}
                          className="inline-flex rounded-lg bg-green-100 px-3 py-1.5 text-xs font-medium text-green-900 transition-colors hover:bg-mint focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-green-700"
                        >
                          {getLocalized(industry.name, lang)}
                        </Link>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
              </div>
            </div>
          </aside>
        </div>
      </Section>
    </>
  );
}
