import { FileText, ArrowUpRight } from "lucide-react";
import { getLocalized, hasItems, hasValue, isCurrentDoc } from "@/lib/visibility";
import { useLang, useTranslations } from "@/i18n";

export function DocsList({ documents, heading }) {
  const lang = useLang();
  const copy = useTranslations();

  const currentDocs = (documents ?? []).filter(isCurrentDoc);
  if (!hasItems(currentDocs)) return null;

  // Group documents by language code (active language first)
  const order = lang === "pl" ? ["pl", "en"] : ["en", "pl"];
  const grouped = order
    .map((code) => ({
      code,
      label: copy.qualityDocs.languageNames[code] ?? code.toUpperCase(),
      items: currentDocs
        .filter((doc) => doc.lang === code)
        .sort((a, b) => (b.date ?? "").localeCompare(a.date ?? "")),
    }))
    .filter((group) => hasItems(group.items));

  const otherDocs = currentDocs.filter((doc) => !order.includes(doc.lang));
  if (hasItems(otherDocs)) {
    grouped.push({
      code: "other",
      label: "Other",
      items: otherDocs,
    });
  }

  return (
    <div>
      {heading && (
        <h2 className="text-lg font-semibold text-green-900">{heading}</h2>
      )}
      <div className="mt-4 space-y-6">
        {grouped.map((group) => (
          <div key={group.code}>
            <h3 className="text-xs font-semibold tracking-[0.08em] text-green-700 uppercase">
              {group.label}
            </h3>
            <ul className="mt-2 divide-y divide-border rounded-2xl border border-border bg-white">
              {group.items.map((doc) => (
                <li
                  key={doc.id ?? `${doc.type}-${doc.url}`}
                  className="flex flex-col gap-3 px-4 py-4 sm:flex-row sm:items-center sm:justify-between"
                >
                  <div className="flex items-start gap-3">
                    <FileText
                      className="mt-0.5 size-4 shrink-0 text-green-700"
                      aria-hidden="true"
                    />
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        {hasValue(doc.type) && (
                          <span className="rounded-md bg-green-100 px-2 py-0.5 text-[0.7rem] font-semibold text-green-900">
                            {doc.type}
                          </span>
                        )}
                        <span className="text-sm font-medium text-green-900">
                          {getLocalized(doc.title, lang)}
                        </span>
                      </div>
                      <p className="mt-1 flex flex-wrap gap-x-4 gap-y-0.5 text-xs tabular-nums text-brand-muted">
                        {hasValue(doc.date) && (
                          <span>
                            {copy.qualityDocs.dateLabel}: {doc.date}
                          </span>
                        )}
                        {hasValue(doc.revision) && (
                          <span>
                            {copy.qualityDocs.revisionLabel} {doc.revision}
                          </span>
                        )}
                      </p>
                    </div>
                  </div>
                  {hasValue(doc.url) && (
                    <a
                      href={doc.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex min-h-9 shrink-0 items-center gap-1 self-start text-sm font-medium text-green-700 transition-colors hover:text-green-800 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-green-700 sm:min-h-0 sm:self-center"
                    >
                      {copy.qualityDocs.downloadLabel}
                      <ArrowUpRight className="size-3.5" aria-hidden="true" />
                    </a>
                  )}
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </div>
  );
}
