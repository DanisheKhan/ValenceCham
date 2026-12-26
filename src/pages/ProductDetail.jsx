import { Link, useParams } from "react-router-dom";
import { ArrowLeft, ArrowRight, CheckCircle2 } from "lucide-react";
import {
  getFamilyBySlug,
  getIndustryBySlug,
  getProductBySlugs,
  getRelatedProducts,
} from "@/lib/catalog";
import { getLocalized, hasItems, hasValue } from "@/lib/visibility";
import { localePath, useLang, useTranslations } from "@/i18n";
import { SEO } from "@/components/seo/SEO";
import { PageHeader } from "@/components/layout/PageHeader";
import { Section } from "@/components/ui/Section";
import { Button } from "@/components/ui/Button";
import { CopyButton } from "@/components/ui/CopyButton";
import { FamilyMotif } from "@/components/ui/FamilyMotif";
import { InteractiveCard } from "@/components/ui/InteractiveCard";
import { MobileCardMarquee } from "@/components/ui/MobileCardMarquee";
import { ProductCard } from "@/components/products/ProductCard";
import { ProductSpecs } from "@/components/products/ProductSpecs";
import { DocsList } from "@/components/products/DocsList";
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
  const relatedProducts = getRelatedProducts(product, 3);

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

  const checklistItems =
    lang === "pl"
      ? [
          "Zastosowanie, strumień procesowy lub podłoża",
          "Wymagana specyfikacja lub metoda badań",
          "Przybliżone roczne zapotrzebowanie i opakowanie",
          "Kraj dostawy oraz potrzeba TDS / SDS / wyników partii",
        ]
      : [
          "Application context, process stream or substrates",
          "Target specification or test method to satisfy",
          "Approximate annual volume and preferred packaging",
          "Delivery country and any TDS / SDS / batch-result needs",
        ];

  const shareUrl = typeof window !== "undefined" ? window.location.href : "";

  return (
    <>
      <SEO
        title={`${productName} — ${copy.productDetail.titleSuffix}`}
        description={application}
      />

      <PageHeader
        eyebrow={familyName}
        title={productName}
        breadcrumbs={[
          { label: copy.nav.home, to: localePath(lang), ariaLabel: copy.nav.breadcrumbLabel },
          { label: copy.nav.products, to: localePath(lang, "/products") },
          { label: familyName, to: localePath(lang, `/products/${family.slug}`) },
          { label: productName },
        ]}
        actions={
          <div className="flex items-center gap-2">
            <CopyButton
              value={shareUrl}
              label={lang === "pl" ? "Kopiuj link do produktu" : "Copy product link"}
              copiedLabel={lang === "pl" ? "Skopiowano link" : "Link copied"}
              className="size-10 rounded-xl border border-border bg-white"
            />
          </div>
        }
      />

      <Section tone="white" spacing="tight">
        <div className="grid grid-cols-1 gap-8 pb-8 sm:gap-10 lg:grid-cols-12 lg:gap-12">
          <div className="lg:col-span-8">
            {hasItems(metaFields) && (
              <dl className="divide-y divide-border border-b border-border">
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

            {/* Guided Enquiry Readiness Checklist — makes sparse pre-launch records genuinely useful */}
            <div className="mt-8 rounded-2xl border border-border bg-white p-4 sm:mt-10 sm:p-6">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="text-sm font-semibold text-green-900">
                  {lang === "pl"
                    ? "Co warto podać w zapytaniu technicznym"
                    : "Enquiry readiness checklist"}
                </h2>
                <span className="rounded-full bg-green-100 px-2.5 py-0.5 text-[0.6875rem] font-semibold text-green-900">
                  {lang === "pl" ? "Szybsza wycena" : "Faster review"}
                </span>
              </div>
              <ul className="mt-4 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                {checklistItems.map((item) => (
                  <li key={item} className="flex items-start gap-2.5 text-sm text-brand-muted">
                    <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-green-700" aria-hidden="true" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>

            {hasItems(product.documents) && (
              <div className="mt-10">
                <DocsList
                  documents={product.documents}
                  heading={copy.productDetail.docsHeading}
                />
              </div>
            )}

            <aside className="mt-8 rounded-2xl border border-border bg-green-50 p-5 sm:p-6">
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
                className="inline-flex items-center gap-1.5 text-sm font-medium text-green-700 transition-colors duration-350 hover:text-green-800 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-green-700"
              >
                <ArrowLeft className="size-4" aria-hidden="true" />
                {copy.productDetail.backToFamily}
              </Link>
            </div>
          </div>

          <aside className="lg:col-span-4">
            <InteractiveCard className="rounded-2xl p-5 sm:p-6 lg:sticky lg:top-24">
              <div className="mb-5 flex items-center gap-3.5 border-b border-border pb-4">
                <FamilyMotif slug={family.slug} className="size-11" />
                <div className="min-w-0">
                  <p className="text-[0.6875rem] font-semibold tracking-[0.08em] text-green-700 uppercase">
                    {lang === "pl" ? "Grupa produktów" : "Product family"}
                  </p>
                  <p className="truncate text-sm font-semibold text-green-900">
                    {familyName}
                  </p>
                </div>
              </div>

              <Button to={ctaHref} variant="primary" size="lg" className="w-full rounded-xl">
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
                          className="inline-flex rounded-full bg-green-100 px-3 py-1.5 text-xs font-medium text-green-900 transition-colors duration-350 hover:bg-green-700 hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-green-700"
                        >
                          {getLocalized(industry.name, lang)}
                        </Link>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              <div className="mt-6 border-t border-border pt-5">
                <p className="text-[0.6875rem] font-semibold tracking-[0.1em] text-brand-muted uppercase">
                  {lang === "pl" ? "Struktura powiązań" : "Portfolio path"}
                </p>
                <ol className="mt-3 space-y-2 border-l-2 border-mint pl-3.5 text-xs">
                  <li>
                    <Link
                      to={localePath(lang, `/products/${family.slug}`)}
                      className="font-medium text-brand-muted hover:text-green-700"
                    >
                      {familyName}
                    </Link>
                  </li>
                  <li className="font-semibold text-green-900">{productName}</li>
                  <li className="tabular-nums text-green-700">
                    {relatedIndustries.length}{" "}
                    {lang === "pl"
                      ? relatedIndustries.length === 1
                        ? "branża"
                        : "branże"
                      : relatedIndustries.length === 1
                        ? "industry"
                        : "industries"}
                  </li>
                </ol>
              </div>
            </InteractiveCard>
          </aside>
        </div>

        {/* Related sibling categories in this family */}
        {hasItems(relatedProducts) && (
          <div className="mt-8 border-t border-border pt-10 pb-8">
            <div className="flex flex-wrap items-end justify-between gap-3">
              <h2 className="text-xl font-semibold tracking-[-0.02em] text-green-900">
                {lang === "pl"
                  ? "Powiązane kategorie w tej grupie"
                  : "Related categories in this family"}
              </h2>
              <Link
                to={localePath(lang, `/products/${family.slug}`)}
                className="inline-flex items-center gap-1 text-sm font-semibold text-green-700 hover:text-green-800"
              >
                {copy.products.viewFamily}
                <ArrowRight className="size-4" aria-hidden="true" />
              </Link>
            </div>
            <div className="mt-5 sm:hidden">
              <MobileCardMarquee
                items={relatedProducts.map((item) => ({ ...item, key: item.slug }))}
                autoPlay={false}
                cardClassName="w-[78vw] max-w-[300px]"
                ariaLabel={
                  lang === "pl"
                    ? "Powiązane kategorie w tej grupie"
                    : "Related categories in this family"
                }
                renderItem={(item, _idx, isDup) => (
                  <ProductCard product={item} tabIndex={isDup ? -1 : undefined} />
                )}
              />
            </div>
            <div className="mt-5 hidden gap-4 sm:grid sm:grid-cols-2 lg:grid-cols-3">
              {relatedProducts.map((item) => (
                <ProductCard key={item.slug} product={item} />
              ))}
            </div>
          </div>
        )}
      </Section>
    </>
  );
}
