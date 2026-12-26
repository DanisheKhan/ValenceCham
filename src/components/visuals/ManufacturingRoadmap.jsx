import { Link } from "react-router-dom";
import { ArrowRight, Building2, Layers, Settings2 } from "lucide-react";
import { company } from "@/data/company";
import { getLocalized } from "@/lib/visibility";
import { localePath, useLang } from "@/i18n";
import { MobileCardMarquee } from "@/components/ui/MobileCardMarquee";
import { cn } from "@/lib/utils";

/**
 * Architectural 3-stage manufacturing disclosure roadmap exclusive to Company.jsx.
 * Strictly mirrors approved plans copy (replaces the duplicate PolandHubBand globe
 * previously mirrored from Home.jsx) and links cleanly back to /#poland-hub for the map.
 */
export function ManufacturingRoadmap() {
  const lang = useLang();

  const stages =
    lang === "pl"
      ? [
          {
            step: "01",
            icon: Building2,
            status: "current",
            badge: "Obecny etap",
            title: "Baza rejestrowa i lokalizacja zakładu",
            body: `Podmiot ${company.legal} jest zarejestrowany w Gorznie (${company.postalCode}, ${getLocalized(company.country, lang)}). Szczegóły techniczne zakładu opublikujemy po ich potwierdzeniu.`,
            detail: `${company.street} · 51.85° N, 21.65° E`,
          },
          {
            step: "02",
            icon: Layers,
            status: "planned",
            badge: "Planowane",
            title: "Przypisane grupy produktów",
            body: "W kolejnym kroku wskażemy dokładnie, które rodziny chemii specjalistycznej — dodatki, promotory adhezji i katalizatory — będą obsługiwane lokalnie.",
            detail: "Zakres portfela produktów",
          },
          {
            step: "03",
            icon: Settings2,
            status: "planned",
            badge: "Planowane",
            title: "Etapy produkcji i kontrola jakości",
            body: "Wyraźnie rozdzielimy etapy syntezy, blendowania oraz konfekcjonowania, wraz ze zweryfikowanymi informacjami o zdolnościach i badaniach jakościowych.",
            detail: "Synteza · Blendowanie · Konfekcjonowanie",
          },
        ]
      : [
          {
            step: "01",
            icon: Building2,
            status: "current",
            badge: "Current focus",
            title: "Registered base & site publication",
            body: `${company.legal} is registered in ${company.city} (${company.postalCode}, ${getLocalized(company.country, lang)}). Verified production site details will be published here as confirmed.`,
            detail: `${company.street} · 51.85° N, 21.65° E`,
          },
          {
            step: "02",
            icon: Layers,
            status: "planned",
            badge: "Planned",
            title: "Assigned product families",
            body: "We will publish exactly which specialty chemical portfolios — additives, adhesion promoters and catalysts — the site will handle.",
            detail: "Verified portfolio scope",
          },
          {
            step: "03",
            icon: Settings2,
            status: "planned",
            badge: "Planned",
            title: "Production stages & quality checks",
            body: "Synthesis, blending and repacking stages will be disclosed separately alongside confirmed capacity figures and quality controls.",
            detail: "Synthesis · Blending · Repacking",
          },
        ];

  return (
    <div className="mt-8 sm:mt-10">
      {/* Mobile / tablet: compact infinite-scrolling stage cards */}
      <div className="lg:hidden">
        <MobileCardMarquee
          items={stages.map((s) => ({ ...s, key: s.step }))}
          durationSeconds={32}
          cardClassName="w-[272px]"
          renderItem={(stage) => {
            const Icon = stage.icon;
            const isCurrent = stage.status === "current";
            return (
              <article
                className={cn(
                  "flex h-full flex-col justify-between rounded-2xl border p-5",
                  isCurrent
                    ? "border-green-700/35 bg-white shadow-[0_14px_34px_-22px_rgba(15,107,79,0.28)]"
                    : "border-border bg-white/85",
                )}
              >
                <div>
                  <div className="flex items-center justify-between gap-3">
                    <span
                      className={cn(
                        "inline-flex size-9 items-center justify-center rounded-xl border",
                        isCurrent
                          ? "border-green-700 bg-green-700 text-white"
                          : "border-border bg-green-50 text-green-700",
                      )}
                    >
                      <Icon className="size-4" aria-hidden="true" />
                    </span>
                    <span
                      className={cn(
                        "inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-[0.68rem] font-semibold",
                        isCurrent
                          ? "bg-green-100 text-green-900"
                          : "bg-green-50 text-brand-muted",
                      )}
                    >
                      {isCurrent && (
                        <span
                          aria-hidden="true"
                          className="size-1.5 rounded-full bg-green-700"
                        />
                      )}
                      {stage.badge}
                    </span>
                  </div>
                  <p className="mt-4 tabular-nums text-[0.68rem] font-semibold tracking-[0.12em] text-green-700 uppercase">
                    {lang === "pl" ? `Etap ${stage.step}` : `Stage ${stage.step}`}
                  </p>
                  <h3 className="mt-1 text-base font-semibold leading-snug tracking-[-0.016em] text-green-900">
                    {stage.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-brand-muted">
                    {stage.body}
                  </p>
                </div>
                <div className="mt-5 border-t border-border/75 pt-3.5 text-xs font-medium text-green-900/80">
                  <span className="tabular-nums">{stage.detail}</span>
                </div>
              </article>
            );
          }}
        />
      </div>

      {/* Desktop: subtle horizontal connecting spine + 3-column grid */}
      <div className="relative hidden gap-5 lg:grid lg:grid-cols-3">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute top-[2.85rem] right-12 left-12 hidden h-px bg-gradient-to-r from-green-700/50 via-border to-border lg:block"
        />

        {stages.map((stage) => {
          const Icon = stage.icon;
          const isCurrent = stage.status === "current";
          return (
            <article
              key={stage.step}
              className={cn(
                "relative flex flex-col justify-between rounded-2xl border p-5 transition-colors duration-300 sm:p-6",
                isCurrent
                  ? "border-green-700/35 bg-white shadow-[0_14px_34px_-22px_rgba(15,107,79,0.28)]"
                  : "border-border bg-white/80 hover:border-green-700/25 hover:bg-white",
              )}
            >
              <div>
                <div className="flex items-center justify-between gap-3">
                  <span
                    className={cn(
                      "inline-flex size-10 items-center justify-center rounded-xl border",
                      isCurrent
                        ? "border-green-700 bg-green-700 text-white"
                        : "border-border bg-green-50 text-green-700",
                    )}
                  >
                    <Icon className="size-[1.1rem]" aria-hidden="true" />
                  </span>
                  <span
                    className={cn(
                      "inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-[0.68rem] font-semibold",
                      isCurrent
                        ? "bg-green-100 text-green-900"
                        : "bg-green-50 text-brand-muted",
                    )}
                  >
                    {isCurrent && (
                      <span
                        aria-hidden="true"
                        className="size-1.5 rounded-full bg-green-700"
                      />
                    )}
                    {stage.badge}
                  </span>
                </div>

                <p className="mt-5 tabular-nums text-[0.68rem] font-semibold tracking-[0.12em] text-green-700 uppercase">
                  {lang === "pl" ? `Etap ${stage.step}` : `Stage ${stage.step}`}
                </p>
                <h3 className="mt-1.5 text-lg font-semibold leading-snug tracking-[-0.016em] text-green-900">
                  {stage.title}
                </h3>
                <p className="mt-2.5 text-sm leading-relaxed text-brand-muted">
                  {stage.body}
                </p>
              </div>

              <div className="mt-6 border-t border-border/75 pt-4 text-xs font-medium text-green-900/80">
                <span className="tabular-nums">{stage.detail}</span>
              </div>
            </article>
          );
        })}
      </div>

      {/* Quiet link back to the interactive map hosted exclusively on Home */}
      <div className="mt-6 flex justify-start sm:justify-end">
        <Link
          to={`${localePath(lang, "/")}#poland-hub`}
          className="group inline-flex items-center gap-1.5 text-xs font-semibold text-green-700 transition-colors hover:text-green-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-green-700"
        >
          {lang === "pl"
            ? "Zobacz lokalizację Gorzna na mapie Europy"
            : "View Gorzno on the Europe map"}
          <ArrowRight
            className="size-3.5 transition-transform duration-300 group-hover:translate-x-1"
            aria-hidden="true"
          />
        </Link>
      </div>
    </div>
  );
}
