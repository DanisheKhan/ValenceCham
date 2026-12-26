import { Fragment } from "react";
import { Link } from "react-router-dom";
import { SUPPORTED_LANGS, useLang, useSwitchLangHref, useTranslations } from "@/i18n";
import { cn } from "@/lib/utils";

function LangOption({ code, active }) {
  const href = useSwitchLangHref(code);

  if (active) {
    return (
      <span
        aria-current="true"
        className="inline-flex min-h-8 min-w-6 items-center justify-center text-xs font-semibold tracking-[0.04em] text-green-900"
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
      className="inline-flex min-h-8 min-w-6 items-center justify-center text-xs font-medium tracking-[0.04em] text-brand-muted transition-colors hover:text-green-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-green-700"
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
      className={cn("inline-flex items-center gap-1.5", className)}
    >
      {SUPPORTED_LANGS.map((code, idx) => (
        <Fragment key={code}>
          {idx > 0 && (
            <span aria-hidden="true" className="text-xs text-border">
              /
            </span>
          )}
          <LangOption code={code} active={lang === code} />
        </Fragment>
      ))}
    </div>
  );
}
