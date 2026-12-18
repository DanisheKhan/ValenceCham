import { industries } from "@/data/industries";
import { getProductsByIndustry } from "@/lib/catalog";
import { getLocalized } from "@/lib/visibility";
import { localePath, useLang, useTranslations } from "@/i18n";
import { SEO } from "@/components/seo/SEO";
import { PageHeader } from "@/components/layout/PageHeader";
import { Section } from "@/components/ui/Section";
import { HoverEffect } from "@/components/ui/card-hover-effect";

export function Industries() {
  const lang = useLang();
  const copy = useTranslations();

  const items = industries.map((industry) => {
    const count = getProductsByIndustry(industry.slug).length;
    return {
      to: localePath(lang, `/industries/${industry.slug}`),
      title: getLocalized(industry.name, lang),
      meta: copy.products.itemCount(count),
    };
  });

  return (
    <>
      <SEO title={copy.industries.title} description={copy.industries.description} />

      <PageHeader
        eyebrow={copy.eyebrow}
        title={copy.industries.heading}
        description={copy.industries.intro}
      />

      <Section tone="white" spacing="tight">
        <div className="pb-8">
          <HoverEffect items={items} columns={2} />
        </div>
      </Section>
    </>
  );
}
