import { Link, useParams } from "react-router-dom";
import { ChevronRight } from "lucide-react";
import { getFamilyBySlug, getProductsByFamily } from "@/lib/catalog";
import { getLocalized } from "@/lib/visibility";
import { localePath, useLang, useTranslations } from "@/i18n";
import { SEO } from "@/components/seo/SEO";
import { Section } from "@/components/ui/Section";
import { Button } from "@/components/ui/Button";
import { ProductRow } from "@/components/products/ProductCard";
import { NotFound } from "./NotFound";

export function ProductFamily() {
  const { familySlug } = useParams();
  const lang = useLang();
  const copy = useTranslations();

  const family = getFamilyBySlug(familySlug);
  if (!family) return <NotFound />;

  const familyName = getLocalized(family.name, lang);
  const familyDesc = getLocalized(family.description, lang);
  const familyProducts = getProductsByFamily(family.slug);

  const categoryHeader = getLocalized(family.tableHeaders?.category, lang);
  const applicationHeader = getLocalized(family.tableHeaders?.application, lang);

  return (
    <>
      <SEO
        title={`${familyName} — ${copy.productDetail.titleSuffix}`}
        description={familyDesc}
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
            <li aria-current="page" className="font-medium text-green-900">
              {familyName}
            </li>
          </ol>
        </nav>

        <div className="max-w-3xl">
          <h1 className="text-3xl font-bold tracking-[-0.03em] text-green-900 sm:text-4xl">
            {familyName}
          </h1>
          <p className="mt-4 text-base leading-relaxed text-brand-muted">
            {familyDesc}
          </p>
        </div>

        {/* Minimal hairline product table matching Offer PDF structure */}
        <div className="mt-12">
          <div className="hidden border-b border-green-700/25 px-3 pb-3 text-xs font-semibold tracking-[0.08em] text-green-700 uppercase md:grid md:grid-cols-12 md:gap-6">
            <span className="md:col-span-5">{categoryHeader}</span>
            <span className="md:col-span-7">{applicationHeader}</span>
          </div>
          <ul className="border-t border-border md:border-t-0">
            {familyProducts.map((product) => (
              <ProductRow key={product.slug} product={product} />
            ))}
          </ul>
        </div>

        <div className="mt-12 flex flex-wrap items-center gap-4 border-t border-border pt-8">
          <Button
            to={localePath(lang, `/contact?family=${encodeURIComponent(family.slug)}`)}
            variant="primary"
          >
            {copy.productDetail.discussApplication}
          </Button>
          <Button to={localePath(lang, "/products")} variant="secondary">
            {copy.home.viewAllProducts}
          </Button>
        </div>
      </Section>
    </>
  );
}
