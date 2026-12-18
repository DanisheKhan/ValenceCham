import { Link } from "react-router-dom";
import { SUPPORTED_LANGS, useLang, useSwitchLangHref, useTranslations } from "@/i18n";
import { cn } from "@/lib/utils";

function LangOption({ code, active, className }) {
  const href = useSwitchLangHref(code);

  if (active) {
    return (
      <span
        aria-current="true"
        className={cn(
          "rounded-md bg-green-100 px-2 py-1 text-xs font-semibold text-green-900",
          className,
        )}
      >
        {code.toUpperCase()}
      </span>
    );
  }

  return (
    <Link
      to={href}
      hrefLang={code}
      lang={code}
      className={cn(
        "rounded-md px-2 py-1 text-xs font-medium text-brand-muted transition-colors hover:bg-green-50 hover:text-green-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-green-700",
        className,
      )}
    >
      {code.toUpperCase()}
    </Link>
  );
}

export function LanguageSwitch({ className }) {
  const lang = useLang();
  const copy = useTranslations();

  return (
    <div
      role="group"
      aria-label={copy.nav.languageSwitchLabel}
      className={cn(
        "inline-flex items-center gap-0.5 rounded-lg border border-border bg-white p-0.5",
        className,
      )}
    >
      {SUPPORTED_LANGS.map((code) => (
        <LangOption key={code} code={code} active={lang === code} />
      ))}
    </div>
  );
}
