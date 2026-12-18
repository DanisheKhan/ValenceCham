// DRAFT - owner/legal approval required
import { company } from "@/data/company";
import { useTranslations } from "@/i18n";
import { SEO } from "@/components/seo/SEO";
import { Section } from "@/components/ui/Section";
import { TracingBeam } from "@/components/ui/tracing-beam";

export function Privacy() {
  const copy = useTranslations();

  return (
    <>
      <SEO title={copy.privacy.title} description={copy.privacy.description} />

      <Section tone="white" spacing="hero">
        <article className="max-w-3xl">
          <p className="text-xs font-semibold tracking-[0.14em] text-green-700 uppercase">
            {copy.eyebrow}
          </p>
          <h1 className="mt-3 text-3xl font-bold tracking-[-0.03em] text-green-900 sm:text-4xl">
            {copy.privacy.heading}
          </h1>

          <p className="mt-5 inline-flex rounded-lg border border-border bg-green-50 px-3.5 py-2 text-xs font-medium text-green-900">
            {copy.privacy.draftNotice}
          </p>

          <TracingBeam className="mt-10">
            <div className="divide-y divide-border border-t border-border">
              {copy.privacy.sections.map((section, idx) => (
                <section key={section.heading} className="py-6">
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
                          className="font-medium text-green-700 underline underline-offset-4 hover:text-green-800"
                        >
                          {company.email}
                        </a>
                        .
                      </>
                    )}
                  </p>
                </section>
              ))}
            </div>
          </TracingBeam>
        </article>
      </Section>
    </>
  );
}
