import { company } from "@/data/company";
import { documents } from "@/data/documents";
import { manufacturing } from "@/data/manufacturing";
import { getCurrentDocuments } from "@/lib/catalog";
import { getLocalized, hasItems, hasValue } from "@/lib/visibility";
import { localePath, useLang, useTranslations } from "@/i18n";
import { SEO } from "@/components/seo/SEO";
import { PageHeader } from "@/components/layout/PageHeader";
import { Section } from "@/components/ui/Section";
import { Button } from "@/components/ui/Button";
import { ImageSlot } from "@/components/ui/ImageSlot";
import { DocsList } from "@/components/products/DocsList";
import { PortfolioBars } from "@/components/visuals/PortfolioBars";
import { DocumentationFlow } from "@/components/visuals/DocumentationFlow";
import { Reveal } from "@/components/ui/Reveal";

function FocusGlyph({ type }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 36 36"
      fill="none"
      className="size-10 transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-105"
    >
      <circle
        cx="18"
        cy="18"
        r="16"
        className="fill-green-50 stroke-border transition-colors duration-500 group-hover:fill-green-100 group-hover:stroke-mint"
      />
      {type === "fuel" && (
        <>
          <line x1="10" y1="18" x2="26" y2="18" stroke="#73E4BF" strokeWidth="2" />
          <circle cx="12" cy="18" r="3" fill="#0F6B4F" />
          <circle cx="24" cy="18" r="3" fill="#73E4BF" />
        </>
      )}
      {type === "bond" && (
        <>
          <path d="M18 9 L26 23 L10 23 Z" stroke="#73E4BF" strokeWidth="1.8" strokeLinejoin="round" />
          <circle cx="18" cy="9" r="2.8" fill="#0F6B4F" />
          <circle cx="26" cy="23" r="2.6" fill="#73E4BF" />
          <circle cx="10" cy="23" r="2.6" fill="#73E4BF" />
        </>
      )}
      {type === "reaction" && (
        <>
          <path d="M10 18 L18 10 L26 18 L18 26 Z" stroke="#73E4BF" strokeWidth="1.8" />
          <circle cx="18" cy="10" r="2.5" fill="#0F6B4F" />
          <circle cx="26" cy="18" r="2.5" fill="#73E4BF" />
          <circle cx="18" cy="26" r="2.5" fill="#0F6B4F" />
          <circle cx="10" cy="18" r="2.5" fill="#73E4BF" />
        </>
      )}
    </svg>
  );
}

function PolandSchematicMark() {
  const lang = useLang();
  return (
    <div className="vc-card-interactive group rounded-2xl p-6">
      <svg
        aria-hidden="true"
        viewBox="0 0 360 170"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="h-40 w-full"
      >
        <circle
          cx="180"
          cy="85"
          r="76"
          stroke="#D9F5E8"
          strokeWidth="1"
          strokeDasharray="3 5"
          className="origin-[180px_85px] transition-transform duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-105"
        />
        <circle cx="180" cy="85" r="52" stroke="#CFEBDD" strokeWidth="1" />
        <circle
          cx="180"
          cy="85"
          r="28"
          className="fill-green-50 stroke-mint transition-colors duration-500 group-hover:fill-green-100/80"
          strokeWidth="1.2"
        />
        <line x1="60" y1="85" x2="300" y2="85" stroke="#CFEBDD" strokeWidth="1" />
        <line x1="180" y1="12" x2="180" y2="158" stroke="#CFEBDD" strokeWidth="1" />
        <path
          d="M144 85 L180 51 L216 85 L180 119 Z"
          stroke="#73E4BF"
          strokeWidth="1.5"
          fill="none"
        />
        <circle cx="180" cy="85" r="6.5" fill="#0F6B4F" />
        <circle
          cx="180"
          cy="85"
          r="12"
          stroke="#0F6B4F"
          strokeOpacity="0.24"
          strokeWidth="1.5"
          className="origin-[180px_85px] transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-125"
        />
        <circle cx="144" cy="85" r="3" fill="#73E4BF" />
        <circle cx="216" cy="85" r="3" fill="#73E4BF" />
        <circle cx="180" cy="51" r="3" fill="#0F6B4F" />
        <circle cx="180" cy="119" r="3" fill="#0F6B4F" />
      </svg>
      <div className="mt-2 flex items-center justify-between border-t border-border pt-3 text-xs">
        <span className="font-semibold text-green-900">
          {company.city}, {getLocalized(company.country, lang)}
        </span>
        <span className="text-brand-muted">{company.legal}</span>
      </div>
    </div>
  );
}

function ManufacturingFacts({ data }) {
  const lang = useLang();
  const copy = useTranslations();

  const processStages = [
    { key: "synthesis", label: copy.manufacturing.fields.synthesis },
    { key: "blending", label: copy.manufacturing.fields.blending },
    { key: "repacking", label: copy.manufacturing.fields.repacking },
  ]
    .map((stage) => ({
      ...stage,
      value: getLocalized(data.process?.[stage.key], lang),
    }))
    .filter((stage) => hasValue(stage.value));

  const capacityText = hasValue(data.capacity?.value)
    ? [
        `${data.capacity.value}${data.capacity.unit ? ` ${data.capacity.unit}` : ""}`,
        data.capacity.date
          ? `(${copy.manufacturing.fields.capacityAsOf} ${data.capacity.date})`
          : "",
      ]
        .filter(Boolean)
        .join(" ")
    : "";

  const baseRows = [
    { label: copy.manufacturing.fields.siteOperator, value: getLocalized(data.siteOperator, lang) },
    { label: copy.manufacturing.fields.location, value: getLocalized(data.location, lang) },
    { label: copy.manufacturing.fields.productionStatus, value: getLocalized(data.productionStatus, lang) },
    { label: copy.manufacturing.fields.capacity, value: capacityText, mono: true },
    { label: copy.manufacturing.fields.qualityChecks, value: getLocalized(data.qualityChecks, lang) },
    { label: copy.manufacturing.fields.packaging, value: getLocalized(data.packaging, lang) },
    { label: copy.manufacturing.fields.sourcingNote, value: getLocalized(data.sourcingNote, lang) },
  ].filter((row) => hasValue(row.value));

  const hasProcess = hasItems(processStages);
  const hasCertificates = hasItems(data.certificates);
  const hasExternal = hasValue(data.externalManufacturer);

  if (!hasItems(baseRows) && !hasProcess && !hasCertificates && !hasExternal) {
    return null;
  }

  const externalRows = hasExternal
    ? [
        { label: copy.manufacturing.externalFields.name, value: getLocalized(data.externalManufacturer.name, lang) },
        { label: copy.manufacturing.externalFields.location, value: getLocalized(data.externalManufacturer.location, lang) },
        { label: copy.manufacturing.externalFields.role, value: getLocalized(data.externalManufacturer.role, lang) },
        { label: copy.manufacturing.externalFields.note, value: getLocalized(data.externalManufacturer.note, lang) },
      ].filter((row) => hasValue(row.value))
    : [];

  return (
    <div className="mt-10 space-y-8">
      {(hasItems(baseRows) || hasProcess) && (
        <dl className="divide-y divide-border rounded-2xl border border-border bg-white">
          {baseRows.map((row) => (
            <div key={row.label} className="vc-row-interactive grid grid-cols-1 gap-1 px-5 py-4 sm:grid-cols-3 sm:gap-4">
              <dt className="text-sm font-medium text-brand-muted">{row.label}</dt>
              <dd className={`text-sm text-green-900 sm:col-span-2 ${row.mono ? "tabular-nums" : ""}`}>
                {row.value}
              </dd>
            </div>
          ))}
          {hasProcess && (
            <div className="grid grid-cols-1 gap-2 px-5 py-4 sm:grid-cols-3 sm:gap-4">
              <dt className="text-sm font-medium text-brand-muted">{copy.manufacturing.fields.process}</dt>
              <dd className="space-y-2 sm:col-span-2">
                {processStages.map((stage) => (
                  <div key={stage.key} className="flex flex-wrap items-baseline gap-2 text-sm">
                    <span className="inline-flex rounded-md bg-green-100 px-2 py-0.5 text-xs font-semibold text-green-900">
                      {stage.label}
                    </span>
                    <span className="text-green-900">{stage.value}</span>
                  </div>
                ))}
              </dd>
            </div>
          )}
        </dl>
      )}

      {hasCertificates && (
        <ul className="divide-y divide-border rounded-2xl border border-border bg-white">
          {data.certificates.map((cert, idx) => (
            <li key={`${cert.name}-${idx}`} className="vc-row-interactive flex flex-col gap-1 px-5 py-4 text-sm sm:flex-row sm:items-center sm:justify-between">
              <div>
                <span className="font-medium text-green-900">{cert.name}</span>
                {hasValue(cert.issuer) && <span className="ml-2 text-brand-muted">— {cert.issuer}</span>}
              </div>
              <div className="flex items-center gap-4 tabular-nums text-xs text-brand-muted">
                {hasValue(cert.validUntil) && <span>{cert.validUntil}</span>}
                {hasValue(cert.url) && (
                  <a href={cert.url} target="_blank" rel="noopener noreferrer" className="font-medium text-green-700 hover:underline">
                    {copy.qualityDocs.downloadLabel}
                  </a>
                )}
              </div>
            </li>
          ))}
        </ul>
      )}

      {hasItems(externalRows) && (
        <aside className="rounded-2xl border border-border bg-green-50 p-6">
          <h3 className="text-base font-semibold text-green-900">{copy.manufacturing.externalHeading}</h3>
          <p className="mt-1 text-xs font-medium text-green-700">{copy.manufacturing.externalDisclaimer}</p>
          <dl className="mt-4 divide-y divide-border border-t border-border">
            {externalRows.map((row) => (
              <div key={row.label} className="grid grid-cols-1 gap-1 py-3 sm:grid-cols-3 sm:gap-4">
                <dt className="text-sm font-medium text-brand-muted">{row.label}</dt>
                <dd className="text-sm text-green-900 sm:col-span-2">{row.value}</dd>
              </div>
            ))}
          </dl>
        </aside>
      )}
    </div>
  );
}

/**
 * Single consolidated company hub combining:
 * - About Valence Chem + 3 focus areas + live portfolio chart + legal entity details
 * - #manufacturing: Our plans for Poland (self-hiding facts & images)
 * - #quality-documents: Documentation workflow + current approved TDS/SDS + direct request CTA
 * Zero repeated copy across multiple stub pages.
 */
export function Company() {
  const lang = useLang();
  const copy = useTranslations();

  const currentDocs = getCurrentDocuments(documents);
  const hasDocs = hasItems(currentDocs);
  const hasImages = hasItems(manufacturing.images);

  const focusAreas =
    lang === "pl"
      ? [
          { type: "fuel", title: "Parametry paliw" },
          { type: "bond", title: "Łączenie powierzchni" },
          { type: "reaction", title: "Kontrola reakcji" },
        ]
      : [
          { type: "fuel", title: "Fuel performance" },
          { type: "bond", title: "Surface bonding" },
          { type: "reaction", title: "Reaction control" },
        ];

  const detailRows = [
    { label: copy.company.labels.brand, value: company.name },
    { label: copy.company.labels.legal, value: company.legal },
    { label: copy.company.labels.address, value: getLocalized(company.address, lang) },
    ...company.registration.map((item) => ({ label: item.label, value: item.value, mono: true })),
    { label: copy.company.labels.email, value: company.email, href: `mailto:${company.email}` },
    { label: copy.company.labels.phone, value: company.phone, href: company.phoneHref, mono: true },
  ];

  return (
    <>
      <SEO title={copy.company.title} description={copy.company.description} />

      <PageHeader
        eyebrow={copy.eyebrow}
        title={copy.company.heading}
        description={copy.company.body}
      >
        <div className="mt-8 grid grid-cols-1 gap-3 sm:grid-cols-3">
          {focusAreas.map((item) => (
            <div
              key={item.title}
              className="vc-card-interactive group flex items-center gap-4 rounded-xl px-5 py-4"
            >
              <FocusGlyph type={item.type} />
              <span className="text-sm font-semibold text-green-900 transition-colors duration-300 group-hover:text-green-700">
                {item.title}
              </span>
            </div>
          ))}
        </div>
      </PageHeader>

      {/* Portfolio share + legal details */}
      <Section tone="white" spacing="default">
        <div className="grid grid-cols-1 items-start gap-8 lg:grid-cols-12">
          <Reveal className="lg:col-span-7">
            <PortfolioBars />
          </Reveal>

          <Reveal delay={0.06} className="lg:col-span-5">
            <div className="vc-card-interactive rounded-2xl p-6 sm:p-7">
              <h2 className="text-xs font-semibold tracking-[0.12em] text-green-700 uppercase">
                {copy.company.detailsHeading}
              </h2>
              <dl className="mt-4 divide-y divide-border">
                {detailRows.map((row) => (
                  <div
                    key={row.label}
                    className="vc-row-interactive grid grid-cols-1 gap-0.5 rounded-md px-2 py-2.5 sm:grid-cols-5 sm:gap-3"
                  >
                    <dt className="text-xs font-medium text-brand-muted sm:col-span-2">
                      {row.label}
                    </dt>
                    <dd
                      className={`text-sm font-medium text-green-900 sm:col-span-3 ${
                        row.mono ? "tabular-nums" : ""
                      }`}
                    >
                      {row.href ? (
                        <a
                          href={row.href}
                          className="text-green-700 underline-offset-4 transition-colors hover:text-green-800 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-green-700"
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
          </Reveal>
        </div>
      </Section>

      {/* Consolidated Manufacturing section — Our plans for Poland */}
      <Section
        id="manufacturing"
        tone="tint"
        bordered
        spacing="default"
        className="scroll-mt-20"
        ariaLabelledBy="manufacturing-heading"
      >
        <Reveal>
          <div className="grid grid-cols-1 items-center gap-8 lg:grid-cols-12">
            <div className="lg:col-span-7">
              <p className="text-[0.7rem] font-semibold tracking-[0.14em] text-green-700 uppercase">
                {copy.nav.manufacturing}
              </p>
              <h2
                id="manufacturing-heading"
                className="mt-2.5 text-2xl font-semibold tracking-[-0.026em] text-green-900 sm:text-3xl"
              >
                {copy.manufacturing.heading}
              </h2>
              {manufacturing.showPlans !== false && (
                <p className="mt-4 max-w-2xl text-sm leading-relaxed text-brand-muted sm:text-base">
                  {copy.manufacturing.body}
                </p>
              )}
            </div>
            <div className="lg:col-span-5">
              <PolandSchematicMark />
            </div>
          </div>

          <ManufacturingFacts data={manufacturing} />

          {hasImages && (
            <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-2">
              {manufacturing.images.map((image, idx) => (
                <ImageSlot
                  key={image.src ?? idx}
                  src={image.src}
                  alt={getLocalized(image.alt, lang)}
                  caption={getLocalized(image.caption, lang)}
                />
              ))}
            </div>
          )}
        </Reveal>
      </Section>

      {/* Consolidated Quality & Documents section */}
      <Section
        id="quality-documents"
        tone="white"
        bordered
        spacing="default"
        className="scroll-mt-20"
        ariaLabelledBy="quality-heading"
      >
        <Reveal>
          <div className="flex flex-col gap-5 md:flex-row md:items-end md:justify-between">
            <div className="max-w-2xl">
              <p className="text-[0.7rem] font-semibold tracking-[0.14em] text-green-700 uppercase">
                {copy.nav.qualityDocuments}
              </p>
              <h2
                id="quality-heading"
                className="mt-2.5 text-2xl font-semibold tracking-[-0.026em] text-green-900 sm:text-3xl"
              >
                {copy.company.qualityHeading}
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-brand-muted sm:text-base">
                {copy.company.qualityBody}
              </p>
            </div>
            <Button
              to={localePath(lang, "/contact?docs=1")}
              variant="primary"
              className="w-fit shrink-0 rounded-lg"
            >
              {copy.qualityDocs.requestDocsCta}
            </Button>
          </div>

          <div className="mt-8">
            <DocumentationFlow />
          </div>

          {hasDocs && (
            <div className="mt-10">
              <DocsList
                documents={currentDocs}
                heading={copy.qualityDocs.listHeading}
              />
            </div>
          )}
        </Reveal>
      </Section>
    </>
  );
}
