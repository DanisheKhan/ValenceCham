import { ArrowRight } from "lucide-react";
import { manufacturing } from "@/data/manufacturing";
import { getLocalized, hasItems, hasValue } from "@/lib/visibility";
import { localePath, useLang, useTranslations } from "@/i18n";
import { SEO } from "@/components/seo/SEO";
import { PageHeader } from "@/components/layout/PageHeader";
import { Section } from "@/components/ui/Section";
import { Button } from "@/components/ui/Button";
import { ImageSlot } from "@/components/ui/ImageSlot";
import { MoleculeVisual } from "@/components/ui/MoleculeVisual";
import { Reveal } from "@/components/ui/Reveal";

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
    {
      label: copy.manufacturing.fields.siteOperator,
      value: getLocalized(data.siteOperator, lang),
    },
    {
      label: copy.manufacturing.fields.location,
      value: getLocalized(data.location, lang),
    },
    {
      label: copy.manufacturing.fields.productionStatus,
      value: getLocalized(data.productionStatus, lang),
    },
    {
      label: copy.manufacturing.fields.capacity,
      value: capacityText,
      mono: true,
    },
    {
      label: copy.manufacturing.fields.qualityChecks,
      value: getLocalized(data.qualityChecks, lang),
    },
    {
      label: copy.manufacturing.fields.packaging,
      value: getLocalized(data.packaging, lang),
    },
    {
      label: copy.manufacturing.fields.sourcingNote,
      value: getLocalized(data.sourcingNote, lang),
    },
  ].filter((row) => hasValue(row.value));

  const hasProcess = hasItems(processStages);
  const hasCertificates = hasItems(data.certificates);
  const hasExternal = hasValue(data.externalManufacturer);

  if (!hasItems(baseRows) && !hasProcess && !hasCertificates && !hasExternal) {
    return null;
  }

  const externalRows = hasExternal
    ? [
        {
          label: copy.manufacturing.externalFields.name,
          value: getLocalized(data.externalManufacturer.name, lang),
        },
        {
          label: copy.manufacturing.externalFields.location,
          value: getLocalized(data.externalManufacturer.location, lang),
        },
        {
          label: copy.manufacturing.externalFields.role,
          value: getLocalized(data.externalManufacturer.role, lang),
        },
        {
          label: copy.manufacturing.externalFields.note,
          value: getLocalized(data.externalManufacturer.note, lang),
        },
      ].filter((row) => hasValue(row.value))
    : [];

  return (
    <div className="space-y-10 pb-12">
      {(hasItems(baseRows) || hasProcess) && (
        <div>
          <h2 className="text-xl font-semibold text-green-900">
            {copy.manufacturing.factsHeading}
          </h2>
          <dl className="mt-4 divide-y divide-border rounded-2xl border border-border bg-white">
            {baseRows.map((row) => (
              <div
                key={row.label}
                className="grid grid-cols-1 gap-1 px-5 py-4 sm:grid-cols-3 sm:gap-4"
              >
                <dt className="text-sm font-medium text-brand-muted">
                  {row.label}
                </dt>
                <dd
                  className={`text-sm text-green-900 sm:col-span-2 ${
                    row.mono ? "tabular-nums" : ""
                  }`}
                >
                  {row.value}
                </dd>
              </div>
            ))}

            {hasProcess && (
              <div className="grid grid-cols-1 gap-2 px-5 py-4 sm:grid-cols-3 sm:gap-4">
                <dt className="text-sm font-medium text-brand-muted">
                  {copy.manufacturing.fields.process}
                </dt>
                <dd className="space-y-2 sm:col-span-2">
                  {processStages.map((stage) => (
                    <div
                      key={stage.key}
                      className="flex flex-col gap-0.5 text-sm sm:flex-row sm:items-baseline sm:gap-2"
                    >
                      <span className="inline-flex w-fit rounded-md bg-green-100 px-2 py-0.5 text-xs font-semibold text-green-900">
                        {stage.label}
                      </span>
                      <span className="text-green-900">{stage.value}</span>
                    </div>
                  ))}
                </dd>
              </div>
            )}
          </dl>
        </div>
      )}

      {hasCertificates && (
        <div>
          <h2 className="text-xl font-semibold text-green-900">
            {copy.manufacturing.fields.certificates}
          </h2>
          <ul className="mt-4 divide-y divide-border rounded-2xl border border-border bg-white">
            {data.certificates.map((cert, idx) => (
              <li
                key={`${cert.name}-${idx}`}
                className="flex flex-col gap-1 px-5 py-4 text-sm sm:flex-row sm:items-center sm:justify-between"
              >
                <div>
                  <span className="font-medium text-green-900">{cert.name}</span>
                  {hasValue(cert.issuer) && (
                    <span className="ml-2 text-brand-muted">— {cert.issuer}</span>
                  )}
                </div>
                <div className="flex items-center gap-4 tabular-nums text-xs text-brand-muted">
                  {hasValue(cert.validUntil) && <span>{cert.validUntil}</span>}
                  {hasValue(cert.url) && (
                    <a
                      href={cert.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="font-medium text-green-700 hover:underline"
                    >
                      {copy.qualityDocs.downloadLabel}
                    </a>
                  )}
                </div>
              </li>
            ))}
          </ul>
        </div>
      )}

      {hasItems(externalRows) && (
        <aside className="rounded-2xl border border-border bg-green-50 p-6">
          <h2 className="text-lg font-semibold text-green-900">
            {copy.manufacturing.externalHeading}
          </h2>
          <p className="mt-1 text-xs font-medium text-green-700">
            {copy.manufacturing.externalDisclaimer}
          </p>
          <dl className="mt-4 divide-y divide-border border-t border-border">
            {externalRows.map((row) => (
              <div
                key={row.label}
                className="grid grid-cols-1 gap-1 py-3 sm:grid-cols-3 sm:gap-4"
              >
                <dt className="text-sm font-medium text-brand-muted">
                  {row.label}
                </dt>
                <dd className="text-sm text-green-900 sm:col-span-2">
                  {row.value}
                </dd>
              </div>
            ))}
          </dl>
        </aside>
      )}
    </div>
  );
}

export function Manufacturing() {
  const lang = useLang();
  const copy = useTranslations();

  const hasImages = hasItems(manufacturing.images);
  const facts = <ManufacturingFacts data={manufacturing} />;

  return (
    <>
      <SEO
        title={copy.manufacturing.title}
        description={copy.manufacturing.description}
      />

      <PageHeader
        eyebrow={copy.eyebrow}
        title={copy.manufacturing.heading}
        description={
          manufacturing.showPlans !== false ? copy.manufacturing.body : undefined
        }
      />

      <Section tone="white" spacing="tight">
        {facts}

        {hasImages && (
          <div className="mb-12 grid grid-cols-1 gap-6 md:grid-cols-2">
            {manufacturing.images.map((image, idx) => (
              <Reveal key={image.src ?? idx} delay={idx * 0.05}>
                <ImageSlot
                  src={image.src}
                  alt={getLocalized(image.alt, lang)}
                  caption={getLocalized(image.caption, lang)}
                />
              </Reveal>
            ))}
          </div>
        )}

        <div className="grid grid-cols-1 items-center gap-8 rounded-2xl border border-border bg-green-50/55 p-6 sm:p-8 md:grid-cols-12">
          <div className="hidden md:col-span-3 md:flex md:justify-center">
            <MoleculeVisual compact className="h-20 w-32" />
          </div>
          <div className="md:col-span-6">
            <h2 className="text-xl font-semibold text-green-900">
              {copy.manufacturing.docsLinkHeading}
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-brand-muted sm:text-base">
              {copy.manufacturing.docsLinkBody}
            </p>
          </div>
          <div className="md:col-span-3 md:flex md:justify-end">
            <Button
              to={localePath(lang, "/manufacturing/quality-documents")}
              variant="secondary"
              className="w-fit shrink-0"
            >
              {copy.manufacturing.docsLinkCta}
              <ArrowRight className="size-4" aria-hidden="true" />
            </Button>
          </div>
        </div>
      </Section>
    </>
  );
}
