import { useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { ArrowRight, CheckCircle2, FileText, Layers, Send } from "lucide-react";
import { localePath, useLang } from "@/i18n";
import { Button } from "@/components/ui/Button";
import { cn } from "@/lib/utils";

/**
 * Interactive 4-step documentation & enquiry workflow derived strictly from
 * the approved "Product quality and documentation" copy.
 * Supports click-to-inspect details with an animated progress spine.
 */
export function DocumentationFlow({ interactive = true }) {
  const lang = useLang();
  const prefersReduced = useReducedMotion();
  const [activeIndex, setActiveIndex] = useState(0);

  const steps =
    lang === "pl"
      ? [
          {
            num: "01",
            icon: Layers,
            title: "Wymagana specyfikacja",
            body: "Wskazujesz zastosowanie, parametry i warunki procesu.",
            detailYouShare:
              "Rodzaj aplikacji, docelowa specyfikacja, przybliżony wolumen roczny oraz kraj dostawy.",
            detailWeConfirm:
              "Wstępna ocena dopasowania kategorii z oferty Valence Chem do wymagań procesu.",
          },
          {
            num: "02",
            icon: CheckCircle2,
            title: "Gatunek i pochodzenie",
            body: "Potwierdzamy proponowany gatunek oraz miejsce wytwarzania.",
            detailYouShare:
              "Ewentualne wymagania dotyczące pakowania, logistyki oraz akceptowalnego pochodzenia.",
            detailWeConfirm:
              "Proponowany gatunek produktu, kraj pochodzenia oraz dostępne opcje opakowań.",
          },
          {
            num: "03",
            icon: FileText,
            title: "Dokumenty TDS / SDS",
            body: "Informujemy, które dokumenty techniczne i bezpieczeństwa są dostępne.",
            detailYouShare:
              "Preferowany język dokumentacji (PL / EN) oraz wymogi działu BHP lub jakości.",
            detailWeConfirm:
              "Lista dostępnych kart TDS/SDS do weryfikacji oraz status REACH/CLP przed ofertą.",
          },
          {
            num: "04",
            icon: Send,
            title: "Wyniki dla partii",
            body: "Na życzenie uwzględniamy wymóg wyników dla konkretnej partii.",
            detailYouShare:
              "Wskazanie w zapytaniu, czy proces wymaga wyników specyficznych dla danej partii.",
            detailWeConfirm:
              "Potwierdzenie zakresu dokumentacji partii i kolejnego kroku ofertowego.",
          },
        ]
      : [
          {
            num: "01",
            icon: Layers,
            title: "Target specification",
            body: "Share your application, target specification and process conditions.",
            detailYouShare:
              "Application context, target spec, approximate annual volume and delivery country.",
            detailWeConfirm:
              "Initial alignment of matching product categories across the Valence Chem portfolio.",
          },
          {
            num: "02",
            icon: CheckCircle2,
            title: "Grade & origin",
            body: "We confirm the proposed grade and its manufacturing origin.",
            detailYouShare:
              "Any packaging, logistics or origin requirements needed by your procurement team.",
            detailWeConfirm:
              "Proposed product grade, manufacturing origin and available supply/packaging options.",
          },
          {
            num: "03",
            icon: FileText,
            title: "TDS / SDS review",
            body: "We confirm which technical and safety documents are available.",
            detailYouShare:
              "Preferred document language (PL / EN) and any EHS or quality review requirements.",
            detailWeConfirm:
              "Which technical and safety data sheets are ready for review alongside REACH/CLP status.",
          },
          {
            num: "04",
            icon: Send,
            title: "Batch-specific results",
            body: "Include a request if your process requires batch-specific results.",
            detailYouShare:
              "Note in your enquiry whether your process requires batch-specific analytical results.",
            detailWeConfirm:
              "Documentation scope for batch-specific verification and next commercial step.",
          },
        ];

  const activeStep = steps[activeIndex] ?? steps[0];
  const progressPct = ((activeIndex + 1) / steps.length) * 100;

  return (
    <div className="space-y-5">
      {/* Interactive step progress bar */}
      <div className="relative hidden h-1 w-full overflow-hidden rounded-full bg-green-100 lg:block" aria-hidden="true">
        <motion.div
          animate={{ width: `${progressPct}%` }}
          transition={
            prefersReduced
              ? { duration: 0 }
              : { duration: 0.48, ease: [0.16, 1, 0.3, 1] }
          }
          className="h-full rounded-full bg-gradient-to-r from-mint to-green-700"
        />
      </div>

      {/* Mobile step swipe indicator */}
      <div className="flex items-center justify-between text-[0.6875rem] font-medium text-brand-muted sm:hidden">
        <span className="tabular-nums text-green-700">
          {activeIndex + 1} / {steps.length}
        </span>
        <span>{lang === "pl" ? "Przesuń kroki →" : "Swipe steps →"}</span>
      </div>

      <div className="vc-no-scrollbar -mx-4 flex snap-x snap-mandatory gap-3 overflow-x-auto px-4 pb-1 sm:mx-0 sm:grid sm:grid-cols-2 sm:gap-4 sm:overflow-visible sm:px-0 sm:pb-0 lg:grid-cols-4">
        {steps.map((step, idx) => {
          const isActive = idx === activeIndex;
          const isCompleted = idx < activeIndex;
          const Icon = step.icon;
          return (
            <button
              key={step.num}
              type="button"
              onClick={() => interactive && setActiveIndex(idx)}
              aria-pressed={interactive ? isActive : undefined}
              className={cn(
                "vc-card-interactive group relative flex w-[238px] shrink-0 snap-start cursor-pointer flex-col justify-between rounded-2xl p-4 text-left transition-all duration-300 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-green-700 sm:w-auto sm:shrink sm:p-5",
                isActive
                  ? "border-green-700/45 bg-green-50/70 shadow-[0_14px_34px_-18px_rgba(15,107,79,0.28)]"
                  : "bg-white",
              )}
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <span
                    className={cn(
                      "inline-flex h-7 items-center rounded-full px-2.5 text-[0.7rem] font-semibold tabular-nums transition-colors duration-300",
                      isActive || isCompleted
                        ? "bg-green-700 text-white"
                        : "bg-green-100 text-green-900 group-hover:bg-green-700 group-hover:text-white",
                    )}
                  >
                    {step.num}
                  </span>
                  <Icon
                    aria-hidden="true"
                    className={cn(
                      "size-4 transition-colors duration-300",
                      isActive ? "text-green-700" : "text-brand-muted/65 group-hover:text-green-700",
                    )}
                  />
                </div>
                <h3
                  className={cn(
                    "mt-4 text-[0.9375rem] font-semibold transition-colors duration-300",
                    isActive ? "text-green-700" : "text-green-900 group-hover:text-green-700",
                  )}
                >
                  {step.title}
                </h3>
                <p className="mt-1.5 text-sm leading-relaxed text-brand-muted">
                  {step.body}
                </p>
              </div>
            </button>
          );
        })}
      </div>

      {interactive && (
        <div className="overflow-hidden rounded-2xl border border-border bg-white p-5 sm:p-6">
          <AnimatePresence mode="wait" initial={false}>
            <motion.div
              key={activeStep.num}
              initial={prefersReduced ? false : { opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={prefersReduced ? undefined : { opacity: 0, y: -4 }}
              transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
              className="grid grid-cols-1 items-center gap-5 md:grid-cols-12"
            >
              <div className="md:col-span-5">
                <p className="text-[0.6875rem] font-semibold tracking-[0.12em] text-green-700 uppercase">
                  {lang === "pl" ? "Co przekazujesz" : "What you share"}
                </p>
                <p className="mt-1.5 text-sm leading-relaxed text-green-900">
                  {activeStep.detailYouShare}
                </p>
              </div>
              <div className="border-t border-border pt-4 md:col-span-5 md:border-t-0 md:border-l md:pt-0 md:pl-5">
                <p className="text-[0.6875rem] font-semibold tracking-[0.12em] text-green-700 uppercase">
                  {lang === "pl" ? "Co potwierdzamy" : "What we confirm"}
                </p>
                <p className="mt-1.5 text-sm leading-relaxed text-brand-muted">
                  {activeStep.detailWeConfirm}
                </p>
              </div>
              <div className="flex md:col-span-2 md:justify-end">
                <Button
                  to={localePath(lang, activeIndex >= 2 ? "/contact?docs=1" : "/contact")}
                  variant="secondary"
                  size="sm"
                  className="w-full rounded-full sm:w-auto"
                >
                  {lang === "pl" ? "Zapytaj" : "Enquire"}
                  <ArrowRight className="size-3.5" aria-hidden="true" />
                </Button>
              </div>
            </motion.div>
          </AnimatePresence>
        </div>
      )}
    </div>
  );
}
