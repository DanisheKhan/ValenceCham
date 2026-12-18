import { Helmet } from "react-helmet-async";
import { useLocation } from "react-router-dom";
import { SITE_URL } from "@/data/company";
import { switchLangPath, useLang } from "@/i18n";

export function SEO({ title, description, path }) {
  const lang = useLang();
  const { pathname } = useLocation();
  const activePath = path ?? pathname;

  const base = SITE_URL.replace(/\/$/, "");
  const canonicalUrl = `${base}${activePath}`;
  const plUrl = `${base}${switchLangPath(activePath, "", "", "pl")}`;
  const enUrl = `${base}${switchLangPath(activePath, "", "", "en")}`;

  return (
    <Helmet>
      <html lang={lang} />
      <title>{title}</title>
      {description && <meta name="description" content={description} />}
      <link rel="canonical" href={canonicalUrl} />
      <link rel="alternate" hrefLang="pl" href={plUrl} />
      <link rel="alternate" hrefLang="en" href={enUrl} />
      <link rel="alternate" hrefLang="x-default" href={plUrl} />
    </Helmet>
  );
}
