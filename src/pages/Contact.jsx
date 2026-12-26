import { useLocation } from "react-router-dom";
import { company } from "@/data/company";
import { getLocalized } from "@/lib/visibility";
import { useLang, useTranslations } from "@/i18n";
import { SEO } from "@/components/seo/SEO";
import { PageHeader } from "@/components/layout/PageHeader";
import { Section } from "@/components/ui/Section";
import { CopyButton } from "@/components/ui/CopyButton";
import { InteractiveCard } from "@/components/ui/InteractiveCard";
import { QuoteForm } from "@/components/forms/QuoteForm";

export function Contact() {
  const lang = useLang();
  const copy = useTranslations();
  const { search } = useLocation();

  return (
    <>
      <SEO title={copy.contact.title} description={copy.contact.description} />

      <PageHeader
        eyebrow={copy.eyebrow}
        title={copy.contact.heading}
        description={copy.contact.body}
      />

      <Section tone="white" spacing="tight">
        <div className="grid grid-cols-1 gap-8 pb-8 sm:gap-10 lg:grid-cols-12">
          <div className="lg:col-span-8">
            <div className="rounded-2xl border border-[#D4E5DC] bg-white p-4 shadow-[0_1px_3px_rgba(18,51,43,0.04),0_14px_34px_-22px_rgba(15,107,79,0.16)] sm:p-8">
              <QuoteForm key={search} />
            </div>
          </div>

          <aside className="space-y-5 lg:col-span-4">
            <InteractiveCard className="rounded-2xl p-5 sm:p-6">
              <h2 className="text-xs font-semibold tracking-[0.1em] text-green-700 uppercase">
                {lang === "pl" ? "Co warto zawrzeć w zapytaniu" : "Helpful to include"}
              </h2>
              <ul className="mt-4 space-y-2.5 text-sm text-green-900">
                {(lang === "pl"
                  ? [
                      "Zastosowanie lub proces",
                      "Docelowa specyfikacja",
                      "Przybliżone roczne zapotrzebowanie",
                      "Kraj lub miejsce dostawy",
                    ]
                  : [
                      "Application or process",
                      "Target specification",
                      "Approximate annual volume",
                      "Delivery location",
                    ]
                ).map((item) => (
                  <li key={item} className="flex items-center gap-2.5">
                    <span
                      aria-hidden="true"
                      className="size-1.5 shrink-0 rounded-full bg-green-700"
                    />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </InteractiveCard>

            <InteractiveCard className="rounded-2xl p-5 sm:p-6">
              <h2 className="text-xs font-semibold tracking-[0.1em] text-green-700 uppercase">
                {copy.contact.detailsHeading}
              </h2>
              <address className="mt-5 space-y-4 text-sm not-italic">
                <div>
                  <p className="font-semibold text-green-900">{company.legal}</p>
                  <p className="text-brand-muted">{company.name}</p>
                </div>
                <p className="leading-relaxed text-green-900">
                  {getLocalized(company.address, lang)}
                </p>
                <div className="space-y-1.5 border-t border-border pt-4 tabular-nums text-xs text-brand-muted">
                  {company.registration.map((item) => (
                    <p key={item.label} className="flex items-center justify-between gap-2">
                      <span>
                        <span className="font-semibold text-green-900">
                          {item.label}:
                        </span>{" "}
                        {item.value}
                      </span>
                      <CopyButton
                        value={item.value}
                        label={`${lang === "pl" ? "Kopiuj" : "Copy"} ${item.label}`}
                        copiedLabel={lang === "pl" ? "Skopiowano" : "Copied"}
                      />
                    </p>
                  ))}
                </div>
                <div className="space-y-2.5 border-t border-border pt-4">
                  <div>
                    <span className="block text-xs text-brand-muted">
                      {copy.company.labels.email}
                    </span>
                    <div className="mt-0.5 flex items-center justify-between gap-2">
                      <a
                        href={`mailto:${company.email}`}
                        className="min-w-0 break-all font-medium text-green-700 underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-green-700"
                      >
                        {company.email}
                      </a>
                      <CopyButton
                        value={company.email}
                        label={lang === "pl" ? "Kopiuj email" : "Copy email"}
                        copiedLabel={lang === "pl" ? "Skopiowano" : "Copied"}
                      />
                    </div>
                  </div>
                  <div>
                    <span className="block text-xs text-brand-muted">
                      {copy.company.labels.phone}
                    </span>
                    <div className="mt-0.5 flex items-center justify-between gap-2">
                      <a
                        href={company.phoneHref}
                        className="font-medium tabular-nums text-green-900 hover:text-green-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-green-700"
                      >
                        {company.phone}
                      </a>
                      <CopyButton
                        value={company.phone}
                        label={lang === "pl" ? "Kopiuj telefon" : "Copy phone"}
                        copiedLabel={lang === "pl" ? "Skopiowano" : "Copied"}
                      />
                    </div>
                  </div>
                </div>
              </address>
            </InteractiveCard>
          </aside>
        </div>
      </Section>
    </>
  );
}
