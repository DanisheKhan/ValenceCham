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
    <div className="mt-10">
      <h2 className="text-lg font-semibold text-green-900">
        {copy.productDetail.specsHeading}
      </h2>
      <div className="mt-4 overflow-x-auto rounded-2xl border border-border bg-white">
        <table className="w-full min-w-[480px] border-collapse text-left text-sm">
          <thead>
            <tr className="border-b border-border bg-green-50 text-xs font-semibold tracking-[0.06em] text-green-700 uppercase">
              <th className="px-4 py-3">{copy.productDetail.specsColumns.property}</th>
              <th className="px-4 py-3">{copy.productDetail.specsColumns.value}</th>
              <th className="px-4 py-3">{copy.productDetail.specsColumns.unit}</th>
              <th className="px-4 py-3">{copy.productDetail.specsColumns.method}</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {validRows.map((row, idx) => (
              <tr key={`${getLocalized(row.name, lang)}-${idx}`}>
                <td className="px-4 py-3 font-medium text-green-900">
                  {getLocalized(row.name, lang)}
                </td>
                <td className="px-4 py-3 tabular-nums text-green-900">
                  {row.value ?? ""}
                </td>
                <td className="px-4 py-3 text-brand-muted">{row.unit ?? ""}</td>
                <td className="px-4 py-3 text-brand-muted">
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
