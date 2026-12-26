import { Link } from "react-router-dom";
import { motion, useReducedMotion } from "framer-motion";
import { ArrowRight, ArrowUp, ArrowUpRight } from "lucide-react";
import { company } from "@/data/company";
import { families } from "@/data/families";
import { getPublishedProducts } from "@/lib/catalog";
import { localePath, useLang, useTranslations } from "@/i18n";
import { getLocalized } from "@/lib/visibility";
import { CopyButton } from "@/components/ui/CopyButton";
import { BrandLogo } from "./BrandLogo";
import { LanguageSwitch } from "./LanguageSwitch";

const EASE = [0.16, 1, 0.3, 1];

export function Footer() {
  const lang = useLang();
  const copy = useTranslations();
  const prefersReduced = useReducedMotion();

  const year = new Date().getFullYear();
  const totalProducts = getPublishedProducts().length;

  const navLinks = [
    { label: copy.nav.home, to: localePath(lang) },
    { label: copy.nav.products, to: localePath(lang, "/products") },
    { label: copy.nav.industries, to: localePath(lang, "/products?view=industry") },
    { label: copy.nav.company, to: localePath(lang, "/company") },
    { label: copy.nav.manufacturing, to: localePath(lang, "/company#manufacturing") },
    {
      label: copy.nav.qualityDocuments,
      to: localePath(lang, "/company#quality-documents"),
    },
    { label: copy.nav.contact, to: localePath(lang, "/contact") },
  ];

  function scrollToTop() {
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  return (
    <footer className="bg-green-900 text-white">
      <div className="mx-auto max-w-[1200px] px-4 pt-10 pb-8 sm:px-6 md:pt-12 lg:px-8">
        {/* 1. Compact CTA bar */}
        <motion.div
          initial={prefersReduced ? false : { opacity: 0, y: 12 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: "some" }}
          transition={{ duration: 0.45, ease: EASE }}
          className="flex flex-col gap-5 pb-9 md:flex-row md:items-center md:justify-between"
        >
          <div>
            <p className="text-[0.6875rem] font-semibold tracking-[0.14em] text-mint uppercase">
              {copy.eyebrow}
            </p>
            <h2 className="mt-1.5 text-xl font-semibold tracking-[-0.025em] text-white sm:text-2xl">
              {lang === "pl"
                ? "Omów wymagania produkcyjne"
                : "Discuss a production requirement"}
            </h2>
          </div>

          <div className="flex flex-col gap-2.5 sm:flex-row sm:flex-wrap sm:items-center sm:gap-3">
            <Link
              to={localePath(lang, "/contact")}
              className="vc-cta-sheen group inline-flex h-11 w-full items-center justify-center gap-2 rounded-full bg-mint px-5 text-sm font-semibold text-green-900 transition-[background-color,transform] duration-200 hover:-translate-y-px hover:bg-green-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-mint sm:h-10 sm:w-auto"
            >
              <span>{copy.nav.requestQuote}</span>
              <ArrowRight
                className="size-4 transition-transform duration-200 group-hover:translate-x-0.5"
                aria-hidden="true"
              />
            </Link>
            <Link
              to={localePath(lang, "/products")}
              className="inline-flex h-11 w-full items-center justify-center gap-1.5 rounded-full border border-white/22 px-5 text-sm font-medium text-white/90 transition-colors duration-200 hover:border-mint hover:text-mint focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-mint sm:h-10 sm:w-auto"
            >
              {lang === "pl"
                ? `Katalog (${totalProducts})`
                : `Browse ${totalProducts} categories`}
            </Link>
          </div>
        </motion.div>

        {/* Crisp animated hairline divider */}
        <motion.div
          aria-hidden="true"
          initial={prefersReduced ? false : { scaleX: 0 }}
          whileInView={{ scaleX: 1 }}
          viewport={{ once: true, amount: "some" }}
          transition={{ duration: 0.65, ease: EASE }}
          className="h-px w-full origin-left bg-white/15"
        />

        {/* 2. Strictly aligned 4-column directory (zero truncation, uniform hover) */}
        <motion.div
          initial={prefersReduced ? false : { opacity: 0, y: 10 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: "some" }}
          transition={{ duration: 0.45, delay: 0.08, ease: EASE }}
          className="grid grid-cols-1 gap-9 py-10 sm:grid-cols-2 md:grid-cols-12 md:gap-8"
        >
          {/* Brand */}
          <div className="md:col-span-3">
            <Link
              to={localePath(lang)}
              className="inline-flex rounded-md py-0.5 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-mint"
            >
              <BrandLogo variant="dark" stacked />
            </Link>
            <p className="mt-3.5 max-w-[240px] text-sm leading-relaxed text-white/70">
              {copy.footer.tagline}
            </p>
            <p className="mt-4 inline-flex items-center gap-2 text-xs text-white/60">
              <span className="size-1.5 rounded-full bg-mint" aria-hidden="true" />
              <span>
                {company.city}, {getLocalized(company.country, lang)}
              </span>
            </p>
          </div>

          {/* Product families — flush-left aligned, same underline hover as nav */}
          <div className="md:col-span-3">
            <h3 className="text-[0.6875rem] font-semibold tracking-[0.14em] text-mint uppercase">
              {copy.nav.products}
            </h3>
            <ul className="mt-4 space-y-2.5">
              {families.map((family) => (
                <li key={family.slug}>
                  <Link
                    to={localePath(lang, `/products/${family.slug}`)}
                    className="vc-link-underline text-left text-sm leading-snug text-white/80 transition-colors duration-200 hover:text-mint focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-mint"
                  >
                    {getLocalized(family.name, lang)}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Navigation */}
          <div className="md:col-span-2">
            <h3 className="text-[0.6875rem] font-semibold tracking-[0.14em] text-mint uppercase">
              {copy.footer.navHeading}
            </h3>
            <ul className="mt-4 space-y-2.5">
              {navLinks.map((link) => (
                <li key={link.to}>
                  <Link
                    to={link.to}
                    className="vc-link-underline text-sm leading-snug text-white/80 transition-colors duration-200 hover:text-mint focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-mint"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Company & Contact — generous 4-col width so email never truncates */}
          <div className="md:col-span-4">
            <h3 className="text-[0.6875rem] font-semibold tracking-[0.14em] text-mint uppercase">
              {copy.footer.contactHeading}
            </h3>
            <address className="mt-4 space-y-2 text-sm not-italic leading-relaxed text-white/80">
              <p className="font-semibold text-white">{company.legal}</p>
              <p className="text-white/70">{getLocalized(company.address, lang)}</p>

              <div className="flex flex-wrap gap-x-4 gap-y-1 pt-1 text-xs tabular-nums text-white/65">
                {company.registration.map((item) => (
                  <span key={item.label} className="inline-flex items-center gap-1">
                    <span>
                      <span className="text-white/45">{item.label}:</span> {item.value}
                    </span>
                    <CopyButton
                      variant="dark"
                      value={item.value}
                      label={`${lang === "pl" ? "Kopiuj" : "Copy"} ${item.label}`}
                      copiedLabel={lang === "pl" ? "Skopiowano" : "Copied"}
                      className="size-5 opacity-60 hover:opacity-100"
                    />
                  </span>
                ))}
              </div>

              <div className="space-y-1.5 pt-2">
                <div className="flex flex-wrap items-center gap-1.5">
                  <a
                    href={`mailto:${company.email}`}
                    className="inline-flex min-w-0 items-center gap-1 break-all text-sm font-medium text-mint transition-colors hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-mint"
                  >
                    <span className="min-w-0">{company.email}</span>
                    <ArrowUpRight className="size-3.5 shrink-0 opacity-75" aria-hidden="true" />
                  </a>
                  <CopyButton
                    variant="dark"
                    value={company.email}
                    label={lang === "pl" ? "Kopiuj email" : "Copy email"}
                    copiedLabel={lang === "pl" ? "Skopiowano" : "Copied"}
                    className="size-7 opacity-70 hover:opacity-100 sm:size-5 sm:opacity-60"
                  />
                </div>

                <div className="flex items-center gap-1.5">
                  <a
                    href={company.phoneHref}
                    className="text-sm tabular-nums text-white/85 transition-colors hover:text-mint focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-mint"
                  >
                    {company.phone}
                  </a>
                  <CopyButton
                    variant="dark"
                    value={company.phone}
                    label={lang === "pl" ? "Kopiuj telefon" : "Copy phone"}
                    copiedLabel={lang === "pl" ? "Skopiowano" : "Copied"}
                    className="size-7 opacity-70 hover:opacity-100 sm:size-5 sm:opacity-60"
                  />
                </div>
              </div>
            </address>
          </div>
        </motion.div>

        {/* 3. Compact bottom legal & utility bar */}
        <div className="flex flex-col gap-3 border-t border-white/12 pt-5 text-xs text-white/65 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
            <p>{copy.footer.rights(year)}</p>
            <Link
              to={localePath(lang, "/privacy")}
              className="vc-link-underline text-white/75 transition-colors hover:text-mint focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-mint"
            >
              {copy.nav.privacy}
            </Link>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-4 sm:justify-end">
            <div className="[&_a]:text-white/60 [&_a:hover]:text-mint [&_span[aria-current]]:text-white [&_span[aria-hidden]]:text-white/25">
              <LanguageSwitch />
            </div>
            <button
              type="button"
              onClick={scrollToTop}
              aria-label={lang === "pl" ? "Wróć na górę" : "Back to top"}
              className="group inline-flex min-h-9 cursor-pointer items-center gap-1.5 rounded-full border border-white/20 px-3.5 py-1.5 text-xs font-medium text-white/80 transition-colors duration-200 hover:border-mint hover:text-mint focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-mint sm:min-h-0 sm:px-3 sm:py-1"
            >
              <ArrowUp
                className="size-3.5 transition-transform duration-200 group-hover:-translate-y-0.5"
                aria-hidden="true"
              />
              <span>{lang === "pl" ? "Góra" : "Top"}</span>
            </button>
          </div>
        </div>

        {/* Lightweight oversized editorial wordmark */}
        <motion.p
          aria-hidden="true"
          initial={prefersReduced ? false : { opacity: 0, y: 12 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: "some" }}
          transition={{ duration: 0.6, ease: EASE }}
          className="mt-6 select-none overflow-hidden text-center text-[clamp(1.65rem,9.6vw,7.75rem)] font-bold leading-[0.86] tracking-[0.06em] whitespace-nowrap text-white/[0.045]"
        >
          VALENCE CHEM
        </motion.p>
      </div>
    </footer>
  );
}
