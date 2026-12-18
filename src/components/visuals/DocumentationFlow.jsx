import { useLang } from "@/i18n";

/**
 * Minimal 4-step documentation & enquiry workflow derived strictly from
 * the Website Developer Brief's "Product quality and documentation" copy.
 */
export function DocumentationFlow() {
  const lang = useLang();

  const steps =
    lang === "pl"
      ? [
          {
            num: "01",
            title: "Wymagana specyfikacja",
            body: "Wskazujesz zastosowanie, parametry i warunki procesu.",
          },
          {
            num: "02",
            title: "Gatunek i pochodzenie",
            body: "Potwierdzamy proponowany gatunek oraz miejsce wytwarzania.",
          },
          {
            num: "03",
            title: "Dokumenty TDS / SDS",
            body: "Informujemy, które dokumenty techniczne i bezpieczeństwa są dostępne.",
          },
          {
            num: "04",
            title: "Wyniki dla partii",
            body: "Na życzenie uwzględniamy wymóg wyników dla konkretnej partii.",
          },
        ]
      : [
          {
            num: "01",
            title: "Target specification",
            body: "Share your application, target specification and process conditions.",
          },
          {
            num: "02",
            title: "Grade & origin",
            body: "We confirm the proposed grade and its manufacturing origin.",
          },
          {
            num: "03",
            title: "TDS / SDS review",
            body: "We confirm which technical and safety documents are available.",
          },
          {
            num: "04",
            title: "Batch-specific results",
            body: "Include a request if your process requires batch-specific results.",
          },
        ];

  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
      {steps.map((step, idx) => (
        <div
          key={step.num}
          className="vc-card-interactive group relative flex flex-col justify-between rounded-2xl p-5"
        >
          <div>
            <div className="flex items-center justify-between">
              <span className="inline-flex h-7 items-center rounded-full bg-green-100 px-2.5 text-[0.7rem] font-semibold tabular-nums text-green-900 transition-colors duration-400 group-hover:bg-green-700 group-hover:text-white">
                {step.num}
              </span>
              {idx < steps.length - 1 && (
                <span
                  aria-hidden="true"
                  className="ml-3 hidden h-px flex-1 bg-gradient-to-r from-mint to-border lg:block"
                />
              )}
            </div>
            <h3 className="mt-4 text-[0.9375rem] font-semibold text-green-900 transition-colors duration-300 group-hover:text-green-700">
              {step.title}
            </h3>
            <p className="mt-1.5 text-sm leading-relaxed text-brand-muted">
              {step.body}
            </p>
          </div>
        </div>
      ))}
    </div>
  );
}
