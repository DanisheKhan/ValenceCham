import { useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { ArrowRight, Check, CheckCircle2, ChevronLeft, ChevronRight, FileText, Layers, Send } from "lucide-react";
import { localePath, useLang } from "@/i18n";
import { FLUENT_EASE, FLUENT_INDICATOR } from "@/lib/motion";
import { Button } from "@/components/ui/Button";
import { cn } from "@/lib/utils";

/**
 * Interactive 4-step documentation & enquiry workflow derived strictly from
 * the approved "Product quality and documentation" copy.
 * Clicking any step smoothly glides the top progress spine and active pointer,
 * directionally transitions the detail panel, and updates step-specific labels,
 * deliverables, and CTA copy.
 */
export function DocumentationFlow({ interactive = true }) {
  const lang = useLang();
  const prefersReduced = useReducedMotion();
  const [activeIndex, setActiveIndex] = useState(0);
  const [direction, setDirection] = useState(1);

  const selectStep = (nextIdx) => {
    if (!interactive) return;
    const clamped = Math.max(0, Math.min(3, nextIdx));
    if (clamped === activeIndex) return;
    setDirection(clamped > activeIndex ? 1 : -1);
    setActiveIndex(clamped);
  };

  const handleTabKeyDown = (e) => {
    if (!interactive) return;
    let next;
    if (e.key === "ArrowRight") next = (activeIndex + 1) % 4;
    else if (e.key === "ArrowLeft") next = (activeIndex + 3) % 4;
    else if (e.key === "Home") next = 0;
    else if (e.key === "End") next = 3;
    else return;
    e.preventDefault();
    selectStep(next);
    const tabs = e.currentTarget.querySelectorAll('[role="tab"]');
    tabs[next]?.focus();
  };

  const steps =
    lang === "pl"
      ? [
          {
            num: "01",
            icon: Layers,
            title: "Wymagana specyfikacja",
            body: "Wskazujesz zastosowanie, parametry i warunki procesu.",
            leftLabel: "Co przekazujesz",
            rightLabel: "Co potwierdzamy",
            detailLeft:
              "Rodzaj aplikacji, docelowa specyfikacja, przybliżony wolumen roczny oraz kraj dostawy.",
            detailRight:
              "Wstępna ocena dopasowania kategorii z oferty Valence Chem do wymagań procesu.",
            chips: ["Zastosowanie", "Specyfikacja", "Wolumen roczny"],
            ctaLabel: "Prześlij specyfikację",
            ctaTo: "/contact",
          },
          {
            num: "02",
            icon: CheckCircle2,
            title: "Gatunek i pochodzenie",
            body: "Potwierdzamy proponowany gatunek oraz miejsce wytwarzania.",
            leftLabel: "Wymogi zakupowe",
            rightLabel: "Potwierdzenie dostawy",
            detailLeft:
              "Ewentualne wymagania dotyczące pakowania, logistyki oraz akceptowalnego pochodzenia.",
            detailRight:
              "Proponowany gatunek produktu, kraj pochodzenia oraz dostępne opcje opakowań.",
            chips: ["Gatunek", "Kraj pochodzenia", "Opakowania"],
            ctaLabel: "Zapytaj o gatunek",
            ctaTo: "/contact",
          },
          {
            num: "03",
            icon: FileText,
            title: "Dokumenty TDS / SDS",
            body: "Informujemy, które dokumenty techniczne i bezpieczeństwa są dostępne.",
            leftLabel: "Preferencje dokumentacji",
            rightLabel: "Status dokumentów",
            detailLeft:
              "Preferowany język dokumentacji (PL / EN) oraz wymogi działu BHP lub jakości.",
            detailRight:
              "Lista dostępnych kart TDS/SDS do weryfikacji oraz status REACH/CLP przed ofertą.",
            chips: ["TDS / SDS", "PL / EN", "REACH / CLP"],
            ctaLabel: "Poproś o TDS / SDS",
            ctaTo: "/contact?docs=1",
          },
          {
            num: "04",
            icon: Send,
            title: "Wyniki dla partii",
            body: "Na życzenie uwzględniamy wymóg wyników dla konkretnej partii.",
            leftLabel: "Zakres dla partii",
            rightLabel: "Kolejny krok ofertowy",
            detailLeft:
              "Wskazanie w zapytaniu, czy proces wymaga wyników specyficznych dla danej partii.",
            detailRight:
              "Potwierdzenie zakresu dokumentacji partii i kolejnego kroku ofertowego.",
            chips: ["Wyniki partii", "Zakres dokumentów", "Wycena"],
            ctaLabel: "Zapytaj o wyniki partii",
            ctaTo: "/contact?docs=1",
          },
        ]
      : [
          {
            num: "01",
            icon: Layers,
            title: "Target specification",
            body: "Share your application, target specification and process conditions.",
            leftLabel: "What you share",
            rightLabel: "What we confirm",
            detailLeft:
              "Application context, target spec, approximate annual volume and delivery country.",
            detailRight:
              "Initial alignment of matching product categories across the Valence Chem portfolio.",
            chips: ["Application", "Target spec", "Annual volume"],
            ctaLabel: "Share specification",
            ctaTo: "/contact",
          },
          {
            num: "02",
            icon: CheckCircle2,
            title: "Grade & origin",
            body: "We confirm the proposed grade and its manufacturing origin.",
            leftLabel: "Procurement requirements",
            rightLabel: "Supply confirmation",
            detailLeft:
              "Any packaging, logistics or origin requirements needed by your procurement team.",
            detailRight:
              "Proposed product grade, manufacturing origin and available supply/packaging options.",
            chips: ["Grade", "Origin", "Packaging"],
            ctaLabel: "Ask about grades",
            ctaTo: "/contact",
          },
          {
            num: "03",
            icon: FileText,
            title: "TDS / SDS review",
            body: "We confirm which technical and safety documents are available.",
            leftLabel: "Document preferences",
            rightLabel: "Documents available",
            detailLeft:
              "Preferred document language (PL / EN) and any EHS or quality review requirements.",
            detailRight:
              "Which technical and safety data sheets are ready for review alongside REACH/CLP status.",
            chips: ["TDS / SDS", "PL / EN", "REACH / CLP"],
            ctaLabel: "Request TDS / SDS",
            ctaTo: "/contact?docs=1",
          },
          {
            num: "04",
            icon: Send,
            title: "Batch-specific results",
            body: "Include a request if your process requires batch-specific results.",
            leftLabel: "Batch testing needs",
            rightLabel: "Next commercial step",
            detailLeft:
              "Note in your enquiry whether your process requires batch-specific analytical results.",
            detailRight:
              "Documentation scope for batch-specific verification and next commercial step.",
            chips: ["Batch results", "Verification scope", "Quotation"],
            ctaLabel: "Ask about batch info",
            ctaTo: "/contact?docs=1",
          },
        ];

  const activeStep = steps[activeIndex] ?? steps[0];
  const ActiveIcon = activeStep.icon;
  const progressPct = ((activeIndex + 1) / steps.length) * 100;
  // Pointer centers cleanly beneath each of the 4 equal columns on desktop (12.5%, 37.5%, 62.5%, 87.5%)
  const pointerLeftPct = activeIndex * 25 + 12.5;

  const panelVariants = prefersReduced
    ? {
        enter: { opacity: 1, x: 0 },
        center: { opacity: 1, x: 0 },
        exit: { opacity: 1, x: 0 },
      }
    : {
        enter: (dir) => ({ opacity: 0, x: dir > 0 ? 10 : -10 }),
        center: { opacity: 1, x: 0 },
        exit: (dir) => ({ opacity: 0, x: dir > 0 ? -10 : 10 }),
      };

  return (
    <div className="space-y-4">
      {/* Interactive step progress bar (desktop) */}
      <div
        className="relative hidden h-1 w-full overflow-hidden rounded-full bg-green-100 lg:block"
        aria-hidden="true"
      >
        <motion.div
          animate={{ width: `${progressPct}%` }}
          transition={
            prefersReduced
              ? { duration: 0 }
              : { duration: 0.65, ease: FLUENT_EASE }
          }
          className="h-full rounded-full bg-gradient-to-r from-mint to-green-700"
        />
      </div>

      {/* Mobile (< sm): sculpted timeline capsule with connected progress rail */}
      <div className="sm:hidden">
        <div
          role="tablist"
          aria-label={lang === "pl" ? "Etapy weryfikacji" : "Verification steps"}
          onKeyDown={handleTabKeyDown}
          className="relative flex items-center justify-between rounded-full border border-border bg-white px-2.5 py-2 shadow-[0_8px_22px_-16px_rgba(15,107,79,0.25)]"
        >
          {/* Connected background & animated emerald progress rail between nodes */}
          <span
            aria-hidden="true"
            className="pointer-events-none absolute top-1/2 right-7 left-7 h-[2px] -translate-y-1/2 rounded-full bg-green-100"
          >
            <motion.span
              animate={{ scaleX: activeIndex / (steps.length - 1) }}
              transition={
                prefersReduced
                  ? { duration: 0 }
                  : { duration: 0.56, ease: FLUENT_EASE }
              }
              style={{ transformOrigin: "left center" }}
              className="block h-full w-full rounded-full bg-gradient-to-r from-mint to-green-700"
            />
          </span>

          {steps.map((step, idx) => {
            const isActive = idx === activeIndex;
            const isCompleted = idx < activeIndex;
            const Icon = step.icon;
            return (
              <button
                key={`m-${step.num}`}
                type="button"
                role="tab"
                aria-selected={interactive ? isActive : undefined}
                aria-controls={`doc-step-panel-${step.num}`}
                aria-label={`${lang === "pl" ? "Etap" : "Step"} ${step.num}: ${step.title}`}
                onClick={() => selectStep(idx)}
                className={cn(
                  "relative z-10 inline-flex h-9 cursor-pointer items-center justify-center rounded-full transition-colors duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-green-700",
                  isActive
                    ? "px-3 text-white"
                    : "w-9 text-brand-muted",
                )}
              >
                {isActive && (
                  <motion.span
                    layoutId={prefersReduced ? undefined : "vc-doc-timeline-capsule"}
                    transition={FLUENT_INDICATOR}
                    className="absolute inset-0 rounded-full bg-green-700 shadow-[0_6px_16px_-6px_rgba(15,107,79,0.5)] ring-2 ring-mint/30"
                  />
                )}
                {!isActive && (
                  <span
                    aria-hidden="true"
                    className={cn(
                      "absolute inset-0.5 rounded-full border transition-colors duration-200",
                      isCompleted
                        ? "border-green-700 bg-green-700 text-white"
                        : "border-border bg-green-50/70",
                    )}
                  />
                )}
                <span className="relative z-10 inline-flex items-center gap-1.5 text-[0.72rem] font-semibold tabular-nums">
                  {isActive ? (
                    <>
                      <Icon className="size-3.5 shrink-0" aria-hidden="true" />
                      <span>{step.num}</span>
                    </>
                  ) : isCompleted ? (
                    <Check className="size-3.5 text-white" strokeWidth={2.5} aria-hidden="true" />
                  ) : (
                    <span className="text-green-900/70">{step.num}</span>
                  )}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Tablet & Desktop (sm+): 4-card workflow grid */}
      <div
        role="tablist"
        aria-label={lang === "pl" ? "Etapy weryfikacji" : "Verification steps"}
        onKeyDown={handleTabKeyDown}
        className="hidden sm:grid sm:grid-cols-2 sm:gap-4 lg:grid-cols-4"
      >
        {steps.map((step, idx) => {
          const isActive = idx === activeIndex;
          const isCompleted = idx < activeIndex;
          const Icon = step.icon;
          return (
            <button
              key={step.num}
              type="button"
              role="tab"
              aria-selected={interactive ? isActive : undefined}
              aria-controls={`doc-step-panel-${step.num}`}
              onClick={() => selectStep(idx)}
              className={cn(
                "vc-card-interactive group relative flex cursor-pointer flex-col justify-between rounded-2xl p-5 text-left transition-all duration-300 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-green-700",
                isActive
                  ? "border-green-700/45 bg-green-50/75 shadow-[0_14px_34px_-18px_rgba(15,107,79,0.28)]"
                  : "bg-white hover:border-green-700/25",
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

      {/* Connected animated bottom detail panel */}
      {interactive && (
        <div className="relative pt-1 lg:pt-2">
          {/* Desktop pointer notch sliding smoothly to sit beneath the active card */}
          <motion.span
            aria-hidden="true"
            animate={{ left: `${pointerLeftPct}%` }}
            transition={
              prefersReduced
                ? { duration: 0 }
                : FLUENT_INDICATOR
            }
            className="pointer-events-none absolute top-[2px] z-10 hidden size-3 -translate-x-1/2 rotate-45 border-t border-l border-green-700/20 bg-[#F9FDFB] lg:block"
          />

          <div
            id={`doc-step-panel-${activeStep.num}`}
            role="tabpanel"
            aria-live="polite"
            className="overflow-hidden rounded-2xl border border-green-700/20 bg-white shadow-[0_14px_34px_-24px_rgba(15,107,79,0.28)]"
          >
            {/* Dynamic step context header bar */}
            <div className="flex flex-col gap-2.5 border-b border-border/75 bg-green-50/45 px-4 py-3.5 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between sm:gap-3 sm:px-6 sm:py-3">
              <div className="flex min-w-0 items-start gap-2.5 sm:items-center">
                <span className="inline-flex size-8 shrink-0 items-center justify-center rounded-lg bg-green-700 text-white sm:size-7">
                  <ActiveIcon className="size-4 sm:size-3.5" aria-hidden="true" />
                </span>
                <div className="min-w-0">
                  <p className="text-[0.65rem] font-semibold tracking-[0.14em] text-green-700 uppercase">
                    {lang === "pl" ? `Etap ${activeStep.num}` : `Step ${activeStep.num}`}
                    <span aria-hidden="true" className="mx-1.5 hidden text-green-700/35 sm:inline">·</span>
                    <span className="hidden text-green-900 sm:inline">{activeStep.title}</span>
                  </p>
                  <h3 className="mt-0.5 text-[1.0625rem] font-semibold leading-snug tracking-[-0.02em] text-green-900 sm:hidden">
                    {activeStep.title}
                  </h3>
                  <p className="mt-1 text-[0.8125rem] leading-snug text-brand-muted sm:hidden">
                    {activeStep.body}
                  </p>
                </div>
              </div>

              {/* Deliverable tags swap per step */}
              <div className="flex flex-wrap items-center gap-1.5 pl-10.5 sm:pl-0">
                <AnimatePresence mode="wait" initial={false}>
                  <motion.div
                    key={`chips-${activeStep.num}`}
                    initial={prefersReduced ? false : { opacity: 0, y: 3 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={prefersReduced ? undefined : { opacity: 0, y: -2 }}
                    transition={{ duration: 0.38, ease: FLUENT_EASE }}
                    className="flex flex-wrap items-center gap-1.5"
                  >
                    {activeStep.chips.map((chip) => (
                      <span
                        key={chip}
                        className="rounded-full border border-border bg-white px-2.5 py-0.5 text-[0.6875rem] font-medium text-green-900/85"
                      >
                        {chip}
                      </span>
                    ))}
                  </motion.div>
                </AnimatePresence>
              </div>
            </div>

            {/* Directional animated step content */}
            <div className="overflow-hidden p-4 sm:p-6">
              <AnimatePresence mode="wait" custom={direction} initial={false}>
                <motion.div
                  key={activeStep.num}
                  custom={direction}
                  variants={panelVariants}
                  initial="enter"
                  animate="center"
                  exit="exit"
                  transition={{ duration: 0.5, ease: FLUENT_EASE }}
                  className="grid grid-cols-1 items-center gap-4 sm:gap-5 md:grid-cols-12"
                >
                  <div className="md:col-span-5">
                    <p className="text-[0.65rem] font-semibold tracking-[0.12em] text-green-700 uppercase sm:text-[0.6875rem]">
                      {activeStep.leftLabel}
                    </p>
                    <p className="mt-1 text-[0.875rem] leading-relaxed text-green-900 sm:mt-1.5 sm:text-sm">
                      {activeStep.detailLeft}
                    </p>
                  </div>
                  <div className="border-t border-border/80 pt-3.5 sm:pt-4 md:col-span-4 md:border-t-0 md:border-l md:pt-0 md:pl-5">
                    <p className="text-[0.65rem] font-semibold tracking-[0.12em] text-green-700 uppercase sm:text-[0.6875rem]">
                      {activeStep.rightLabel}
                    </p>
                    <p className="mt-1 text-[0.875rem] leading-relaxed text-brand-muted sm:mt-1.5 sm:text-sm">
                      {activeStep.detailRight}
                    </p>
                  </div>
                  <div className="flex flex-col gap-2.5 border-t border-border/75 pt-3.5 md:col-span-3 md:items-end md:border-t-0 md:pt-0">
                    <Button
                      to={localePath(lang, activeStep.ctaTo)}
                      variant="secondary"
                      size="sm"
                      className="h-10 w-full rounded-full border-green-700/25 bg-green-700 whitespace-nowrap text-white hover:border-green-800 hover:bg-green-800 hover:text-white md:h-9 md:w-auto md:border-border md:bg-white md:text-green-700 md:hover:border-green-700 md:hover:bg-green-50 md:hover:text-green-800"
                    >
                      {activeStep.ctaLabel}
                      <ArrowRight className="size-3.5" aria-hidden="true" />
                    </Button>
                    {/* Quick step-through controls */}
                    <div className="flex items-center justify-between gap-2 md:justify-end">
                      <button
                        type="button"
                        onClick={() => selectStep(activeIndex - 1)}
                        disabled={activeIndex === 0}
                        aria-label={lang === "pl" ? "Poprzedni krok" : "Previous step"}
                        className="inline-flex size-8 items-center justify-center rounded-full border border-border bg-white text-green-900 transition-colors hover:border-green-700/40 hover:bg-green-50 disabled:cursor-not-allowed disabled:opacity-35 md:size-7"
                      >
                        <ChevronLeft className="size-4 md:size-3.5" aria-hidden="true" />
                      </button>
                      <span className="tabular-nums text-[0.72rem] font-medium text-brand-muted md:text-[0.6875rem]">
                        {activeStep.num} / 0{steps.length}
                      </span>
                      <button
                        type="button"
                        onClick={() => selectStep(activeIndex + 1)}
                        disabled={activeIndex === steps.length - 1}
                        aria-label={lang === "pl" ? "Następny krok" : "Next step"}
                        className="inline-flex size-8 items-center justify-center rounded-full border border-border bg-white text-green-900 transition-colors hover:border-green-700/40 hover:bg-green-50 disabled:cursor-not-allowed disabled:opacity-35 md:size-7"
                      >
                        <ChevronRight className="size-4 md:size-3.5" aria-hidden="true" />
                      </button>
                    </div>
                  </div>
                </motion.div>
              </AnimatePresence>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
