import { useLocation, useParams } from "react-router-dom";
import { en } from "./en";
import { pl } from "./pl";

export const SUPPORTED_LANGS = ["pl", "en"];
export const DEFAULT_LANG = "pl";

const DICTIONARIES = { pl, en };

export function isValidLang(value) {
  return SUPPORTED_LANGS.includes(value);
}

export function getDictionary(lang) {
  return DICTIONARIES[isValidLang(lang) ? lang : DEFAULT_LANG];
}

export function useLang() {
  const { lang } = useParams();
  return isValidLang(lang) ? lang : DEFAULT_LANG;
}

export function useTranslations() {
  const lang = useLang();
  return DICTIONARIES[lang];
}

/**
 * Simple dot-path lookup with fallback to English and key name.
 */
export function t(lang, path) {
  const dict = getDictionary(lang);
  const parts = path.split(".");
  let cursor = dict;
  for (const part of parts) {
    if (cursor && typeof cursor === "object" && part in cursor) {
      cursor = cursor[part];
    } else {
      return path;
    }
  }
  return cursor;
}

/**
 * Prefix any internal route path (e.g. "/products") with the active language.
 */
export function localePath(lang, path = "") {
  const safeLang = isValidLang(lang) ? lang : DEFAULT_LANG;
  if (!path || path === "/") return `/${safeLang}`;
  const normalized = path.startsWith("/") ? path : `/${path}`;
  return `/${safeLang}${normalized}`;
}

/**
 * Swap ONLY the :lang segment while keeping route, query string, and hash.
 */
export function switchLangPath(pathname, search, hash, targetLang) {
  const safeTarget = isValidLang(targetLang) ? targetLang : DEFAULT_LANG;
  const segments = pathname.split("/");
  if (segments.length > 1 && isValidLang(segments[1])) {
    segments[1] = safeTarget;
    return `${segments.join("/")}${search || ""}${hash || ""}`;
  }
  return `/${safeTarget}${pathname === "/" ? "" : pathname}${search || ""}${hash || ""}`;
}

export function useSwitchLangHref(targetLang) {
  const { pathname, search, hash } = useLocation();
  return switchLangPath(pathname, search, hash, targetLang);
}
