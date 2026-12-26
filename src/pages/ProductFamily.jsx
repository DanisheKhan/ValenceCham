import { useParams } from "react-router-dom";
import { getFamilyBySlug, getProductsByFamily } from "@/lib/catalog";
import { getLocalized } from "@/lib/visibility";
import { localePath, useLang, useTranslations } from "@/i18n";
import { SEO } from "@/components/seo/SEO";
import { PageHeader } from "@/components/layout/PageHeader";
import { Section } from "@/components/ui/Section";
import { Button } from "@/components/ui/Button";
import { FamilyMotif } from "@/components/ui/FamilyMotif";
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

      <PageHeader
        title={familyName}
        description={familyDesc}
        subtitle={copy.products.itemCount(familyProducts.length)}
        breadcrumbs={[
          { label: copy.nav.home, to: localePath(lang), ariaLabel: copy.nav.breadcrumbLabel },
          { label: copy.nav.products, to: localePath(lang, "/products") },
          { label: familyName },
        ]}
        actions={
          <div className="flex w-full items-center gap-3 sm:w-auto">
            <FamilyMotif slug={family.slug} className="hidden size-12 sm:block" />
            <Button
              to={localePath(lang, `/contact?family=${encodeURIComponent(family.slug)}`)}
              variant="primary"
              className="w-full rounded-full sm:w-auto"
            >
              {copy.productDetail.discussApplication}
            </Button>
          </div>
        }
      />

      <Section tone="white" spacing="tight">
        <div className="pb-6">
          <div className="hidden border-b border-green-700/25 px-4 pb-3 text-xs font-semibold tracking-[0.08em] text-green-700 uppercase md:grid md:grid-cols-12 md:gap-6">
            <span className="md:col-span-5">{categoryHeader}</span>
            <span className="md:col-span-7">{applicationHeader}</span>
          </div>
          <ul className="border-t border-border md:border-t-0">
            {familyProducts.map((product) => (
              <ProductRow key={product.slug} product={product} />
            ))}
          </ul>
        </div>
      </Section>
    </>
  );
}
