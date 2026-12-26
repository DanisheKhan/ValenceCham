import { Suspense, lazy, useState } from "react";
import { company } from "@/data/company";
import { getLocalized } from "@/lib/visibility";
import { useLang } from "@/i18n";
import { Reveal } from "@/components/ui/Reveal";
import { cn } from "@/lib/utils";

const PolandHubVisual = lazy(() =>
  import("@/components/three/PolandHubVisual").then((m) => ({
    default: m.PolandHubVisual,
  })),
);

// Lightweight mirror of PolandHubVisual corridor metadata (keeps europeGeoData lazy-loaded)
const CORRIDOR_ITEMS = [
  {
    id: "uk",
    label: { en: "United Kingdom", pl: "Wielka Brytania" },
    km: 1570,
  },
  {
    id: "iberia",
    label: { en: "Iberian Peninsula", pl: "Półwysep Iberyjski" },
    km: 2310,
  },
  {
    id: "italy",
    label: { en: "Northern Italy", pl: "Północne Włochy" },
    km: 1160,
  },
  {
    id: "nordics",
    label: { en: "Nordics", pl: "Skandynawia" },
    km: 990,
  },
  {
    id: "se-europe",
    label: { en: "South-East Europe", pl: "Europa Pd.-Wsch." },
    km: 890,
  },
];

/**
 * Full-section architectural showcase featuring the borderless oversized
 * Europe & Poland globe paired with editorial copy, exact registered location
 * metadata and interactive great-circle corridor selectors.
 */
export function PolandHubBand({
  id,
  headingId,
  eyebrow,
  heading,
  date,
  body,
  cta,
  afterContent,
}) {
  const lang = useLang();
  const [activeRegionId, setActiveRegionId] = useState(null);

  return (
    <section
      id={id}
      aria-labelledby={headingId}
      className="relative scroll-mt-20 overflow-x-clip border-t border-border bg-[radial-gradient(ellipse_at_76%_50%,#E3F6EC_0%,#F1FBF6_44%,#F9FDFB_100%)]"
    >
      {/* Lightweight static architectural dot grid (zero CSS maskImage GPU overhead) */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-[0.22]"
        style={{
          backgroundImage:
            "radial-gradient(rgba(15, 107, 79, 0.22) 1px, transparent 1px)",
          backgroundSize: "24px 24px",
        }}
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            "radial-gradient(ellipse at 72% 50%, rgba(235, 249, 242, 0.88) 0%, rgba(241, 251, 246, 0.45) 45%, rgba(249, 253, 251, 0) 78%)",
        }}
      />

      <div className="relative mx-auto w-full max-w-[1280px] px-4 py-12 sm:px-6 sm:py-16 md:py-20 lg:px-8">
        <Reveal>
          <div className="grid grid-cols-1 items-center gap-8 sm:gap-10 lg:grid-cols-12 lg:gap-8">
            {/* Editorial left column */}
            <div className="relative z-10 lg:col-span-5">
              <p className="inline-flex items-center gap-2 text-[0.7rem] font-semibold tracking-[0.14em] text-green-700 uppercase">
                <span className="size-1.5 rounded-full bg-mint" aria-hidden="true" />
                {eyebrow}
              </p>
              <h2
                id={headingId}
                className="mt-3 text-[1.75rem] leading-[1.12] font-semibold tracking-[-0.028em] text-green-900 sm:text-4xl lg:text-[2.65rem] lg:leading-[1.08]"
              >
                {heading}
              </h2>
              {date && (
                <p className="mt-2 text-xs font-medium tabular-nums text-brand-muted">
                  {date}
                </p>
              )}
              {body && (
                <p className="mt-4 max-w-lg text-sm leading-relaxed text-brand-muted sm:text-base">
                  {body}
                </p>
              )}

              {/* Registered location readout — clean aligned ledger on mobile */}
              <div className="mt-6 border-t border-green-900/12 pt-4 text-xs sm:mt-7 sm:pt-5">
                <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1 sm:justify-start sm:gap-x-5">
                  <span className="inline-flex items-center gap-2 font-semibold text-green-900">
                    <span className="relative flex size-2 shrink-0" aria-hidden="true">
                      <span className="vc-beacon-ring absolute inline-flex h-full w-full rounded-full bg-mint opacity-75" />
                      <span className="relative inline-flex size-2 rounded-full bg-green-700" />
                    </span>
                    <span>
                      {company.city}, {getLocalized(company.country, lang)}
                    </span>
                  </span>
                  <span className="tabular-nums font-medium text-brand-muted">
                    51.85° N · 21.65° E
                  </span>
                  <span className="w-full text-brand-muted/80 sm:w-auto">
                    {company.postalCode} · {company.street}
                  </span>
                </div>
              </div>

              {/* Interactive European great-circle corridor selectors */}
              <div className="mt-5 sm:mt-6">
                <p className="text-[0.65rem] font-semibold tracking-[0.12em] text-brand-muted/85 uppercase">
                  {lang === "pl"
                    ? "Przybliżona odległość w linii prostej od Gorzna"
                    : "Approximate great-circle distance from Gorzno"}
                </p>
                <div className="mt-2.5 overflow-hidden rounded-xl border border-green-900/12 bg-white/80 divide-y divide-green-900/8 shadow-[0_6px_20px_-16px_rgba(15,107,79,0.22)] lg:flex lg:flex-wrap lg:gap-2 lg:overflow-visible lg:rounded-none lg:border-0 lg:bg-transparent lg:divide-y-0 lg:shadow-none">
                  {CORRIDOR_ITEMS.map((item) => {
                    const isActive = activeRegionId === item.id;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onMouseEnter={() => setActiveRegionId(item.id)}
                        onMouseLeave={() => setActiveRegionId(null)}
                        onFocus={() => setActiveRegionId(item.id)}
                        onBlur={() => setActiveRegionId(null)}
                        onClick={() =>
                          setActiveRegionId((prev) =>
                            prev === item.id ? null : item.id,
                          )
                        }
                        aria-pressed={isActive}
                        className={cn(
                          "flex w-full cursor-pointer items-center justify-between gap-3 px-3.5 py-2.5 text-left text-[0.8125rem] transition-colors duration-200 focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-green-700 lg:inline-flex lg:w-auto lg:justify-start lg:gap-1.5 lg:rounded-full lg:border lg:px-3 lg:py-1 lg:text-[0.72rem] lg:transition-all lg:focus-visible:outline-offset-2",
                          isActive
                            ? "bg-green-700 text-white lg:border-green-700/45 lg:shadow-[0_6px_16px_-8px_rgba(15,107,79,0.55)]"
                            : "bg-transparent text-green-900 hover:bg-green-50/90 lg:border-green-900/12 lg:bg-white/75 lg:hover:border-green-700/35 lg:hover:bg-white",
                        )}
                      >
                        <span className="inline-flex min-w-0 items-center gap-2 font-medium">
                          <span
                            aria-hidden="true"
                            className={cn(
                              "size-1.5 shrink-0 rounded-full transition-colors lg:hidden",
                              isActive ? "bg-mint" : "bg-green-700/30",
                            )}
                          />
                          <span className="truncate">{getLocalized(item.label, lang)}</span>
                        </span>
                        <span
                          className={cn(
                            "shrink-0 tabular-nums text-[0.75rem] font-medium lg:text-[0.68rem] lg:font-normal",
                            isActive ? "text-green-100" : "text-brand-muted",
                          )}
                        >
                          ~{item.km.toLocaleString(lang === "pl" ? "pl-PL" : "en-US")} km
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {cta && <div className="mt-5 flex sm:mt-7 [&>*]:w-full sm:[&>*]:w-auto">{cta}</div>}
            </div>

            {/* Oversized borderless globe stage */}
            <div className="lg:col-span-7 lg:-mr-6 xl:-mr-12">
              <Suspense
                fallback={
                  <div className="flex h-[300px] items-center justify-center sm:h-[460px] lg:h-[580px] xl:h-[630px]">
                    <div className="aspect-square h-[82%] rounded-full border border-border/70 bg-white/50" />
                  </div>
                }
              >
                <PolandHubVisual
                  variant="section"
                  activeRegionId={activeRegionId}
                  onRegionHover={setActiveRegionId}
                />
              </Suspense>
            </div>
          </div>

          {afterContent}
        </Reveal>
      </div>
    </section>
  );
}
