import { getLocalized, hasItems, hasValue } from "@/lib/visibility";
import { useLang, useTranslations } from "@/i18n";

export function ProductSpecs({ properties }) {
  const lang = useLang();
  const copy = useTranslations();

  if (!hasItems(properties)) return null;

  const validRows = properties.filter(
    (row) => hasValue(row?.name) || hasValue(row?.value),
  );
  if (!hasItems(validRows)) return null;

  return (
    <div className="mt-8 sm:mt-10">
      <div className="flex items-baseline justify-between gap-2">
        <h2 className="text-lg font-semibold text-green-900">
          {copy.productDetail.specsHeading}
        </h2>
        <span className="text-[0.6875rem] text-brand-muted sm:hidden">
          {lang === "pl" ? "Przewiń →" : "Scroll →"}
        </span>
      </div>
      <div className="mt-4 overflow-x-auto rounded-2xl border border-border bg-white [-webkit-overflow-scrolling:touch]">
        <table className="w-full min-w-[460px] border-collapse text-left text-xs sm:text-sm">
          <thead>
            <tr className="border-b border-border bg-green-50 text-[0.6875rem] font-semibold tracking-[0.06em] text-green-700 uppercase sm:text-xs">
              <th className="px-3 py-2.5 sm:px-4 sm:py-3">{copy.productDetail.specsColumns.property}</th>
              <th className="px-3 py-2.5 sm:px-4 sm:py-3">{copy.productDetail.specsColumns.value}</th>
              <th className="px-3 py-2.5 sm:px-4 sm:py-3">{copy.productDetail.specsColumns.unit}</th>
              <th className="px-3 py-2.5 sm:px-4 sm:py-3">{copy.productDetail.specsColumns.method}</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {validRows.map((row, idx) => (
              <tr key={`${getLocalized(row.name, lang)}-${idx}`}>
                <td className="px-3 py-2.5 font-medium text-green-900 sm:px-4 sm:py-3">
                  {getLocalized(row.name, lang)}
                </td>
                <td className="px-3 py-2.5 tabular-nums text-green-900 sm:px-4 sm:py-3">
                  {row.value ?? ""}
                </td>
                <td className="px-3 py-2.5 text-brand-muted sm:px-4 sm:py-3">{row.unit ?? ""}</td>
                <td className="px-3 py-2.5 text-brand-muted sm:px-4 sm:py-3">
                  {getLocalized(row.method, lang)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
