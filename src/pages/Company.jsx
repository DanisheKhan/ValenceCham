import { company } from "@/data/company";
import { getLocalized } from "@/lib/visibility";
import { useLang, useTranslations } from "@/i18n";
import { SEO } from "@/components/seo/SEO";
import { PageHeader } from "@/components/layout/PageHeader";
import { Section } from "@/components/ui/Section";
import { Reveal } from "@/components/ui/Reveal";
import { MoleculeVisual } from "@/components/ui/MoleculeVisual";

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

      <PageHeader
        eyebrow={copy.eyebrow}
        title={copy.company.heading}
        description={copy.company.body}
      />

      <Section tone="white" spacing="default">
        <div className="grid grid-cols-1 items-start gap-12 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <Reveal>
              <h2 className="text-xl font-semibold tracking-[-0.02em] text-green-900 sm:text-2xl">
                {copy.company.qualityHeading}
              </h2>
              <p className="mt-3 max-w-2xl text-sm leading-relaxed text-brand-muted sm:text-base">
                {copy.company.qualityBody}
              </p>
            </Reveal>

            <Reveal delay={0.05} className="mt-10">
              <div className="flex items-center justify-center rounded-2xl border border-border bg-green-50/45 py-10">
                <MoleculeVisual compact className="h-24 w-36" />
              </div>
            </Reveal>
          </div>

          <div className="lg:col-span-5">
            <Reveal delay={0.06}>
              <h2 className="text-sm font-semibold tracking-[0.1em] text-green-700 uppercase">
                {copy.company.detailsHeading}
              </h2>
              <dl className="mt-4 divide-y divide-border rounded-2xl border border-border bg-white">
                {detailRows.map((row) => (
                  <div
                    key={row.label}
                    className="grid grid-cols-1 gap-1 px-5 py-3.5 sm:grid-cols-3 sm:gap-3"
                  >
                    <dt className="text-xs font-medium text-brand-muted sm:text-sm">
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
            </Reveal>
          </div>
        </div>
      </Section>
    </>
  );
}
