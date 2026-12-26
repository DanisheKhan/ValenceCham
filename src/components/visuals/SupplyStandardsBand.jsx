import { Link } from "react-router-dom";
import { ArrowRight, FileCheck2, FlaskConical, MapPinCheck } from "lucide-react";
import { localePath, useLang, useTranslations } from "@/i18n";
import { Section } from "@/components/ui/Section";
import { Reveal } from "@/components/ui/Reveal";

/**
 * Distinct executive "How we work" band exclusive to Home.jsx.
 * - Mobile (< md): compact hairline-divided 3-row editorial list (zero carousel fatigue).
 * - Desktop (md+): crisp 3-column card grid.
 */
export function SupplyStandardsBand() {
  const lang = useLang();
  const copy = useTranslations();

  const pillars =
    lang === "pl"
      ? [
          {
            num: "01",
            icon: MapPinCheck,
            title: "Potwierdzony gatunek i pochodzenie",
            body: "Dla każdego zapytania jasno wskazujemy proponowany gatunek produktu oraz miejsce jego wytwarzania przed przygotowaniem oferty.",
            meta: "Przed wyceną",
          },
          {
            num: "02",
            icon: FileCheck2,
            title: "Dokumentacja TDS / SDS i REACH",
            body: "Informujemy, które karty techniczne i bezpieczeństwa są gotowe do weryfikacji oraz jaki jest aktualny status REACH/CLP.",
            meta: "PL / EN",
          },
          {
            num: "03",
            icon: FlaskConical,
            title: "Dobór pod warunki procesu",
            body: "Rekomendacje opieramy na wymaganej specyfikacji, parametrach aplikacji oraz ewentualnej potrzebie wyników dla konkretnej partii.",
            meta: "Na życzenie: partia",
          },
        ]
      : [
          {
            num: "01",
            icon: MapPinCheck,
            title: "Grade & origin confirmed",
            body: "On every enquiry we confirm the proposed product grade and its manufacturing origin clearly before quotation or supply.",
            meta: "Pre-quotation",
          },
          {
            num: "02",
            icon: FileCheck2,
            title: "TDS / SDS & REACH clarity",
            body: "We confirm which technical and safety data sheets are ready for review alongside current REACH/CLP status in PL or EN.",
            meta: "PL / EN",
          },
          {
            num: "03",
            icon: FlaskConical,
            title: "Process-matched selection",
            body: "Proposals reflect your target specification, operating conditions, and whether your process requires batch-specific results.",
            meta: "Batch option",
          },
        ];

  return (
    <Section tone="white" bordered ariaLabelledBy="home-standards-heading">
      <Reveal>
        <div className="flex flex-col gap-3 md:flex-row md:items-end md:justify-between">
          <div className="max-w-2xl">
            <p className="text-[0.6875rem] font-semibold tracking-[0.14em] text-green-700 uppercase sm:text-[0.7rem]">
              {lang === "pl" ? "Standardy współpracy" : "Technical standards"}
            </p>
            <h2
              id="home-standards-heading"
              className="mt-2 text-2xl font-semibold tracking-[-0.028em] text-green-900 sm:text-3xl"
            >
              {lang === "pl"
                ? "Przejrzyste podstawy każdej oferty"
                : "Clear verification before every quotation"}
            </h2>
          </div>
          <Link
            to={localePath(lang, "/company#quality-documents")}
            className="group inline-flex shrink-0 items-center gap-1.5 text-sm font-semibold text-green-700 transition-colors duration-350 hover:text-green-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-green-700"
          >
            {copy.nav.qualityDocuments}
            <ArrowRight
              className="size-4 transition-transform duration-500 ease-[cubic-bezier(0.22,0.61,0.36,1)] group-hover:translate-x-1"
              aria-hidden="true"
            />
          </Link>
        </div>
      </Reveal>

      {/* Mobile: clean hairline-divided 3-row editorial list for instant scan */}
      <Reveal delay={0.06} className="mt-6 md:hidden">
        <ul className="divide-y divide-border/80 overflow-hidden rounded-2xl border border-border bg-green-50/35">
          {pillars.map((pillar) => {
            const Icon = pillar.icon;
            return (
              <li key={pillar.num} className="p-4.5">
                <div className="flex items-start gap-3.5">
                  <span className="mt-0.5 inline-flex size-9 shrink-0 items-center justify-center rounded-xl border border-border bg-white text-green-700 shadow-[0_2px_8px_-4px_rgba(18,51,43,0.12)]">
                    <Icon className="size-4" aria-hidden="true" />
                  </span>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-baseline justify-between gap-2">
                      <h3 className="text-[0.95rem] font-semibold leading-snug tracking-[-0.016em] text-green-900">
                        {pillar.title}
                      </h3>
                      <span className="shrink-0 tabular-nums text-[0.65rem] font-semibold text-brand-muted/75">
                        {pillar.num}
                      </span>
                    </div>
                    <p className="mt-1.5 text-sm leading-relaxed text-brand-muted">
                      {pillar.body}
                    </p>
                    <span className="mt-2.5 inline-flex items-center rounded-full bg-white px-2.5 py-0.5 text-[0.68rem] font-semibold text-green-700 ring-1 ring-inset ring-border">
                      {pillar.meta}
                    </span>
                  </div>
                </div>
              </li>
            );
          })}
        </ul>
      </Reveal>

      {/* Desktop: 3-column grid */}
      <div className="mt-10 hidden gap-5 md:grid md:grid-cols-3">
        {pillars.map((pillar, idx) => {
          const Icon = pillar.icon;
          return (
            <Reveal key={pillar.num} delay={idx * 0.08} className="h-full">
              <article className="group flex h-full flex-col justify-between rounded-2xl border border-border bg-green-50/45 p-7 transition-colors duration-500 ease-[cubic-bezier(0.22,0.61,0.36,1)] hover:border-green-700/28 hover:bg-green-50/85">
                <div>
                  <div className="flex items-center justify-between gap-3">
                    <span className="inline-flex size-10 items-center justify-center rounded-xl border border-border bg-white text-green-700 shadow-[0_2px_8px_-4px_rgba(18,51,43,0.12)] transition-colors duration-500 ease-[cubic-bezier(0.22,0.61,0.36,1)] group-hover:border-green-700/30 group-hover:bg-green-700 group-hover:text-white">
                      <Icon className="size-[1.15rem]" aria-hidden="true" />
                    </span>
                    <span className="tabular-nums text-[0.7rem] font-semibold tracking-[0.08em] text-brand-muted/75">
                      {pillar.num}
                    </span>
                  </div>

                  <h3 className="mt-6 text-lg font-semibold leading-snug tracking-[-0.018em] text-green-900">
                    {pillar.title}
                  </h3>
                  <p className="mt-2.5 text-sm leading-relaxed text-brand-muted">
                    {pillar.body}
                  </p>
                </div>

                <div className="mt-6 border-t border-border/80 pt-4">
                  <span className="inline-flex items-center rounded-full bg-white px-2.5 py-1 text-[0.68rem] font-semibold text-green-700 ring-1 ring-inset ring-border">
                    {pillar.meta}
                  </span>
                </div>
              </article>
            </Reveal>
          );
        })}
      </div>
    </Section>
  );
}
