import { useLocation } from "react-router-dom";
import { company } from "@/data/company";
import { getLocalized } from "@/lib/visibility";
import { useLang, useTranslations } from "@/i18n";
import { SEO } from "@/components/seo/SEO";
import { Section } from "@/components/ui/Section";
import { QuoteForm } from "@/components/forms/QuoteForm";
import { GlowingEffect } from "@/components/ui/glowing-effect";
import { TextGenerateEffect } from "@/components/ui/text-generate-effect";

export function Contact() {
  const lang = useLang();
  const copy = useTranslations();
  const { search } = useLocation();

  return (
    <>
      <SEO title={copy.contact.title} description={copy.contact.description} />

      <Section tone="white" spacing="hero">
        <div className="max-w-3xl">
          <p className="text-xs font-semibold tracking-[0.14em] text-green-700 uppercase">
            {copy.eyebrow}
          </p>
          <h1 className="mt-3 text-3xl font-bold tracking-[-0.03em] text-green-900 sm:text-4xl">
            {copy.contact.heading}
          </h1>
          <TextGenerateEffect
            words={copy.contact.body}
            staggerDelay={0.022}
            className="mt-4 text-base leading-relaxed text-brand-muted"
          />
        </div>

        <div className="mt-12 grid grid-cols-1 gap-10 lg:grid-cols-12">
          <div className="lg:col-span-8">
            <div className="relative rounded-2xl">
              <GlowingEffect spread={42} proximity={72} borderWidth={1.5} />
              <div className="relative z-10 rounded-2xl border border-border bg-green-50/45 p-6 sm:p-8">
                <QuoteForm key={search} />
              </div>
            </div>
          </div>

          <aside className="lg:col-span-4">
            <div className="relative rounded-2xl">
              <GlowingEffect spread={36} proximity={64} borderWidth={1.5} />
              <div className="relative z-10 rounded-2xl border border-border bg-white p-6">
              <h2 className="text-sm font-semibold tracking-[0.08em] text-green-700 uppercase">
                {copy.contact.detailsHeading}
              </h2>
              <address className="mt-5 space-y-4 text-sm not-italic">
                <div>
                  <p className="font-semibold text-green-900">{company.name}</p>
                  <p className="text-brand-muted">{company.legal}</p>
                </div>
                <p className="leading-relaxed text-green-900">
                  {getLocalized(company.address, lang)}
                </p>
                <div className="border-t border-border pt-4 tabular-nums text-xs text-brand-muted space-y-1">
                  {company.registration.map((item) => (
                    <p key={item.label}>
                      <span className="font-semibold text-green-900">
                        {item.label}:
                      </span>{" "}
                      {item.value}
                    </p>
                  ))}
                </div>
                <div className="space-y-2 border-t border-border pt-4">
                  <p>
                    <span className="block text-xs text-brand-muted">
                      {copy.company.labels.email}
                    </span>
                    <a
                      href={`mailto:${company.email}`}
                      className="font-medium text-green-700 underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-green-700"
                    >
                      {company.email}
                    </a>
                  </p>
                  <p>
                    <span className="block text-xs text-brand-muted">
                      {copy.company.labels.phone}
                    </span>
                    <a
                      href={company.phoneHref}
                      className="font-medium tabular-nums text-green-900 hover:text-green-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-green-700"
                    >
                      {company.phone}
                    </a>
                  </p>
                </div>
              </address>
              </div>
            </div>
          </aside>
        </div>
      </Section>
    </>
  );
}
