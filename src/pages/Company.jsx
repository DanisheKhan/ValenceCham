import { company } from "@/data/company";
import { getLocalized } from "@/lib/visibility";
import { useLang, useTranslations } from "@/i18n";
import { SEO } from "@/components/seo/SEO";
import { Section } from "@/components/ui/Section";
import { Reveal } from "@/components/ui/Reveal";
import { ImageSlot } from "@/components/ui/ImageSlot";
import { GlowingEffect } from "@/components/ui/glowing-effect";
import { TextGenerateEffect } from "@/components/ui/text-generate-effect";

export function Company() {
  const lang = useLang();
  const copy = useTranslations();

  const detailRows = [
    { label: copy.company.labels.brand, value: company.name },
    { label: copy.company.labels.legal, value: company.legal },
    {
      label: copy.company.labels.address,
      value: getLocalized(company.address, lang),
    },
    ...company.registration.map((item) => ({
      label: item.label,
      value: item.value,
      mono: true,
    })),
    {
      label: copy.company.labels.email,
      value: company.email,
      href: `mailto:${company.email}`,
    },
    {
      label: copy.company.labels.phone,
      value: company.phone,
      href: company.phoneHref,
      mono: true,
    },
  ];

  return (
    <>
      <SEO title={copy.company.title} description={copy.company.description} />

      <Section tone="white" spacing="hero">
        <div className="grid grid-cols-1 items-start gap-12 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <p className="text-xs font-semibold tracking-[0.14em] text-green-700 uppercase">
              {copy.eyebrow}
            </p>
            <h1 className="mt-3 text-3xl font-bold tracking-[-0.03em] text-green-900 sm:text-4xl">
              {copy.company.heading}
            </h1>
            <TextGenerateEffect
              words={copy.company.body}
              staggerDelay={0.025}
              className="mt-5 max-w-2xl text-base leading-relaxed text-brand-muted sm:text-[1.0625rem]"
            />

            <div className="mt-12 border-t border-border pt-10">
              <h2 className="text-xl font-semibold text-green-900 sm:text-2xl">
                {copy.company.qualityHeading}
              </h2>
              <p className="mt-3 max-w-2xl text-sm leading-relaxed text-brand-muted sm:text-base">
                {copy.company.qualityBody}
              </p>
            </div>
          </div>

          <div className="lg:col-span-5">
            <Reveal>
              <ImageSlot aspect="4/3" />
            </Reveal>
          </div>
        </div>
      </Section>

      <Section tone="tint" bordered ariaLabelledBy="company-details-heading">
        <Reveal>
          <div className="max-w-3xl">
            <h2
              id="company-details-heading"
              className="text-xl font-semibold text-green-900 sm:text-2xl"
            >
              {copy.company.detailsHeading}
            </h2>
            <div className="relative mt-6 rounded-2xl">
              <GlowingEffect spread={40} proximity={64} borderWidth={1.5} />
              <dl className="relative z-10 divide-y divide-border rounded-2xl border border-border bg-white">
              {detailRows.map((row) => (
                <div
                  key={row.label}
                  className="grid grid-cols-1 gap-1 px-5 py-4 sm:grid-cols-3 sm:gap-4"
                >
                  <dt className="text-sm font-medium text-brand-muted">
                    {row.label}
                  </dt>
                  <dd
                    className={`text-sm font-medium text-green-900 sm:col-span-2 ${
                      row.mono ? "tabular-nums" : ""
                    }`}
                  >
                    {row.href ? (
                      <a
                        href={row.href}
                        className="text-green-700 underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-green-700"
                      >
                        {row.value}
                      </a>
                    ) : (
                      row.value
                    )}
                  </dd>
                </div>
              ))}
              </dl>
            </div>
          </div>
        </Reveal>
      </Section>
    </>
  );
}
