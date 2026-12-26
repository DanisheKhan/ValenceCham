// DRAFT - owner/legal approval required
import { company } from "@/data/company";
import { useTranslations } from "@/i18n";
import { SEO } from "@/components/seo/SEO";
import { PageHeader } from "@/components/layout/PageHeader";
import { Section } from "@/components/ui/Section";

export function Privacy() {
  const copy = useTranslations();

  return (
    <>
      <SEO title={copy.privacy.title} description={copy.privacy.description} />

      <PageHeader eyebrow={copy.eyebrow} title={copy.privacy.heading}>
        <p className="mt-5 inline-flex rounded-lg border border-border bg-white px-3.5 py-2 text-xs font-medium text-green-900">
          {copy.privacy.draftNotice}
        </p>
      </PageHeader>

      <Section tone="white" spacing="tight">
        <article className="max-w-3xl divide-y divide-border pb-8">
          {copy.privacy.sections.map((section, idx) => (
            <section key={section.heading} className="py-6 first:pt-0">
              <h2 className="text-lg font-semibold text-green-900">
                {section.heading}
              </h2>
              <p className="mt-2.5 text-sm leading-relaxed text-brand-muted sm:text-base">
                {idx === copy.privacy.sections.length - 1
                  ? section.body.replace(company.email, "").replace(/\.\s*$/, "")
                  : section.body}
                {idx === copy.privacy.sections.length - 1 && (
                  <>
                    <a
                      href={`mailto:${company.email}`}
                      className="break-all font-medium text-green-700 underline underline-offset-4 hover:text-green-800"
                    >
                      {company.email}
                    </a>
                    .
                  </>
                )}
              </p>
            </section>
          ))}
        </article>
      </Section>
    </>
  );
}
