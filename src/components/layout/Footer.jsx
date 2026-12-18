import { Link } from "react-router-dom";
import { company } from "@/data/company";
import { localePath, useLang, useTranslations } from "@/i18n";
import { getLocalized } from "@/lib/visibility";
import { BrandLogo } from "./BrandLogo";

export function Footer() {
  const lang = useLang();
  const copy = useTranslations();
  const year = new Date().getFullYear();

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

  return (
    <footer className="bg-green-900 text-white">
      <div className="mx-auto max-w-[1200px] px-5 py-14 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-10 md:grid-cols-12">
          {/* Brand */}
          <div className="md:col-span-5">
            <Link
              to={localePath(lang)}
              className="inline-flex rounded-md py-1 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-mint"
            >
              <BrandLogo variant="dark" />
            </Link>
            <p className="mt-4 max-w-sm text-sm leading-relaxed text-white/80">
              {copy.footer.tagline}
            </p>
          </div>

          {/* Navigation */}
          <div className="md:col-span-3">
            <h2 className="text-xs font-semibold tracking-[0.12em] text-mint uppercase">
              {copy.footer.navHeading}
            </h2>
            <ul className="mt-4 space-y-2.5">
              {navLinks.map((link) => (
                <li key={link.to}>
                  <Link
                    to={link.to}
                    className="text-sm text-white/85 transition-colors hover:text-mint focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-mint"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Legal & contact details */}
          <div className="md:col-span-4">
            <h2 className="text-xs font-semibold tracking-[0.12em] text-mint uppercase">
              {copy.footer.contactHeading}
            </h2>
            <address className="mt-4 space-y-2 text-sm not-italic leading-relaxed text-white/85">
              <p className="font-medium text-white">{company.legal}</p>
              <p>{getLocalized(company.address, lang)}</p>
              <p className="tabular-nums text-white/75">
                {company.registration.map((item) => `${item.label}: ${item.value}`).join(" | ")}
              </p>
              <p className="pt-1">
                <a
                  href={`mailto:${company.email}`}
                  className="text-mint underline-offset-4 transition-colors hover:text-white hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-mint"
                >
                  {company.email}
                </a>
              </p>
              <p>
                <a
                  href={company.phoneHref}
                  className="tabular-nums text-white/85 transition-colors hover:text-mint focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-mint"
                >
                  {company.phone}
                </a>
              </p>
            </address>
          </div>
        </div>

        {/* Bottom legal bar */}
        <div className="mt-12 flex flex-col gap-3 border-t border-white/15 pt-6 text-xs text-white/75 sm:flex-row sm:items-center sm:justify-between">
          <p>{copy.footer.rights(year)}</p>
          <Link
            to={localePath(lang, "/privacy")}
            className="text-white/85 transition-colors hover:text-mint focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-mint"
          >
            {copy.nav.privacy}
          </Link>
        </div>
      </div>
    </footer>
  );
}
