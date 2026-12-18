import { industries } from "@/data/industries";
import { getProductsByIndustry } from "@/lib/catalog";
import { getLocalized } from "@/lib/visibility";
import { localePath, useLang, useTranslations } from "@/i18n";
import { SEO } from "@/components/seo/SEO";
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
      description: getLocalized(industry.prompt, lang),
      meta: copy.products.itemCount(count),
    };
  });

  return (
    <>
      <SEO title={copy.industries.title} description={copy.industries.description} />

      <Section tone="white" spacing="hero">
        <div className="max-w-3xl">
          <p className="text-xs font-semibold tracking-[0.14em] text-green-700 uppercase">
            {copy.eyebrow}
          </p>
          <h1 className="mt-3 text-3xl font-bold tracking-[-0.03em] text-green-900 sm:text-4xl">
            {copy.industries.heading}
          </h1>
          <p className="mt-4 text-base leading-relaxed text-brand-muted">
            {copy.industries.intro}
          </p>
        </div>

        <div className="mt-10 -mx-1">
          <HoverEffect items={items} columns={2} />
        </div>
      </Section>
    </>
  );
}
