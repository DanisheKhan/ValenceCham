import { useEffect, useState } from "react";
import { Link, NavLink, useLocation } from "react-router-dom";
import {
  AnimatePresence,
  motion,
  useReducedMotion,
} from "framer-motion";
import { ArrowRight, ArrowUpRight, ChevronDown, Menu, X } from "lucide-react";
import { families } from "@/data/families";
import { getProductsByFamily } from "@/lib/catalog";
import { getLocalized } from "@/lib/visibility";
import { localePath, useLang, useTranslations } from "@/i18n";
import { FLUENT_EASE, FLUENT_INDICATOR } from "@/lib/motion";
import { Button } from "@/components/ui/Button";
import { BrandLogo } from "./BrandLogo";
import { LanguageSwitch } from "./LanguageSwitch";
import { cn } from "@/lib/utils";

/**
 * Architectural full-width navbar enhanced with:
 * - GPU scroll-progress emerald hairline at the bottom border
 * - Shared layoutId active indicator underline
 * - Desktop Products mega-dropdown (all 6 families with live counts)
 * - Compact Enquiry Basket pill trigger when items are added
 */
export function Header() {
  const lang = useLang();
  const copy = useTranslations();
  const { pathname } = useLocation();
  const prefersReduced = useReducedMotion();

  const [scrolled, setScrolled] = useState(false);
  const [openPath, setOpenPath] = useState(null);
  const [productsMenuPath, setProductsMenuPath] = useState(null);
  const [mobileProductsOpen, setMobileProductsOpen] = useState(false);
  const menuOpen = openPath === pathname;
  const productsMenuOpen = productsMenuPath === pathname;

  useEffect(() => {
    function onScroll() {
      const next = window.scrollY > 12;
      setScrolled((prev) => (prev === next ? prev : next));
    }
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    if (!menuOpen && !productsMenuOpen) return;
    function onKeyDown(event) {
      if (event.key === "Escape") {
        setOpenPath(null);
        setProductsMenuPath(null);
      }
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [menuOpen, productsMenuOpen]);

  const navItems = [
    { label: copy.nav.home, to: localePath(lang), end: true },
    { label: copy.nav.products, to: localePath(lang, "/products"), mega: true },
    { label: copy.nav.company, to: localePath(lang, "/company") },
    { label: copy.nav.contact, to: localePath(lang, "/contact") },
  ];

  return (
    <header
      className={cn(
        "sticky inset-x-0 top-0 z-40 w-full border-b border-border bg-white/95 backdrop-blur-md transition-shadow duration-300",
        scrolled && "shadow-[0_6px_24px_-16px_rgba(18,51,43,0.16)]",
      )}
    >
      <div className="mx-auto flex h-16 max-w-[1200px] items-center justify-between gap-3 px-4 sm:gap-6 sm:px-6 lg:px-8">
        {/* Left: Brand */}
        <Link
          to={localePath(lang)}
          className="inline-flex shrink-0 items-center py-1 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-green-700"
        >
          <BrandLogo variant="light" />
        </Link>

        {/* Center: Editorial navigation with optional Products mega-dropdown */}
        <nav
          aria-label={copy.nav.mainLabel}
          className="hidden h-full items-center gap-7 lg:flex"
        >
          {navItems.map((item) =>
            item.mega ? (
              <div
                key={item.to}
                className="relative flex h-full items-center"
                onMouseEnter={() => setProductsMenuPath(pathname)}
                onMouseLeave={() => setProductsMenuPath(null)}
              >
                <NavLink
                  to={item.to}
                  aria-expanded={productsMenuOpen}
                  className={({ isActive }) =>
                    cn(
                      "relative inline-flex h-full items-center gap-1 text-[0.875rem] whitespace-nowrap transition-colors duration-200 focus-visible:outline-2 focus-visible:outline-offset-[-4px] focus-visible:outline-green-700",
                      isActive
                        ? "font-semibold text-green-900"
                        : "font-medium text-brand-muted hover:text-green-900",
                    )
                  }
                >
                  {({ isActive }) => (
                    <>
                      <span>{item.label}</span>
                      <ChevronDown
                        className={cn(
                          "size-3.5 transition-transform duration-350 ease-[cubic-bezier(0.22,0.61,0.36,1)]",
                          productsMenuOpen && "rotate-180",
                        )}
                        aria-hidden="true"
                      />
                      {isActive && (
                        <motion.span
                          layoutId={prefersReduced ? undefined : "vc-nav-active"}
                          aria-hidden="true"
                          transition={FLUENT_INDICATOR}
                          className="pointer-events-none absolute inset-x-0 -bottom-px h-[2px] bg-green-700"
                        />
                      )}
                    </>
                  )}
                </NavLink>

                <AnimatePresence>
                  {productsMenuOpen && (
                    <motion.div
                      initial={prefersReduced ? false : { opacity: 0, y: 5 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={prefersReduced ? undefined : { opacity: 0, y: 3 }}
                      transition={{ duration: 0.4, ease: FLUENT_EASE }}
                      className="absolute top-full left-1/2 z-50 w-[560px] -translate-x-1/2 pt-2"
                    >
                      <div className="overflow-hidden rounded-2xl border border-border bg-white shadow-[0_24px_56px_-22px_rgba(18,51,43,0.28)]">
                        <div className="grid grid-cols-2 gap-1 p-3">
                          {families.map((family) => {
                            const count = getProductsByFamily(family.slug).length;
                            return (
                              <Link
                                key={family.slug}
                                to={localePath(lang, `/products/${family.slug}`)}
                                onClick={() => setProductsMenuPath(null)}
                                className="group/item flex items-start justify-between gap-3 rounded-xl px-3.5 py-2.5 transition-colors duration-200 hover:bg-green-50 focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-green-700"
                              >
                                <div className="min-w-0">
                                  <p className="text-[0.8125rem] font-semibold leading-snug text-green-900 transition-colors group-hover/item:text-green-700">
                                    {getLocalized(family.name, lang)}
                                  </p>
                                  <p className="mt-0.5 text-[0.6875rem] tabular-nums text-brand-muted">
                                    {copy.products.itemCount(count)}
                                  </p>
                                </div>
                                <ArrowUpRight
                                  className="mt-0.5 size-3.5 shrink-0 text-brand-muted/70 transition-transform duration-200 group-hover/item:translate-x-0.5 group-hover/item:-translate-y-0.5 group-hover/item:text-green-700"
                                  aria-hidden="true"
                                />
                              </Link>
                            );
                          })}
                        </div>
                        <div className="flex items-center justify-between border-t border-border bg-green-50/70 px-4 py-2.5 text-xs">
                          <Link
                            to={localePath(lang, "/products?view=industry")}
                            onClick={() => setProductsMenuPath(null)}
                            className="font-medium text-brand-muted transition-colors hover:text-green-700"
                          >
                            {copy.products.tabIndustry}
                          </Link>
                          <Link
                            to={localePath(lang, "/products")}
                            onClick={() => setProductsMenuPath(null)}
                            className="group/all inline-flex items-center gap-1 font-semibold text-green-700 hover:text-green-800"
                          >
                            {copy.home.viewAllProducts}
                            <ArrowRight
                              className="size-3.5 transition-transform duration-200 group-hover/all:translate-x-0.5"
                              aria-hidden="true"
                            />
                          </Link>
                        </div>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            ) : (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                className={({ isActive }) =>
                  cn(
                    "relative inline-flex h-full items-center text-[0.875rem] whitespace-nowrap transition-colors duration-200 focus-visible:outline-2 focus-visible:outline-offset-[-4px] focus-visible:outline-green-700",
                    isActive
                      ? "font-semibold text-green-900"
                      : "font-medium text-brand-muted hover:text-green-900",
                  )
                }
              >
                {({ isActive }) => (
                  <>
                    <span>{item.label}</span>
                    {isActive && (
                      <motion.span
                        layoutId={prefersReduced ? undefined : "vc-nav-active"}
                        aria-hidden="true"
                        transition={FLUENT_INDICATOR}
                        className="pointer-events-none absolute inset-x-0 -bottom-px h-[2px] bg-green-700"
                      />
                    )}
                  </>
                )}
              </NavLink>
            ),
          )}
        </nav>

        {/* Right: Minimal PL / EN + divider + CTA */}
        <div className="hidden items-center gap-4 lg:flex">
          <LanguageSwitch />
          <span aria-hidden="true" className="h-4 w-px bg-border" />
          <Button
            to={localePath(lang, "/contact")}
            variant="primary"
            size="sm"
            className="h-9 rounded-full px-4 text-[0.8125rem] font-medium"
          >
            {copy.nav.requestQuote}
          </Button>
        </div>

        {/* Mobile controls */}
        <div className="flex shrink-0 items-center gap-2 sm:gap-3 lg:hidden">
          <LanguageSwitch />
          <button
            type="button"
            aria-expanded={menuOpen}
            aria-controls="mobile-nav-drawer"
            aria-label={menuOpen ? copy.nav.menuClose : copy.nav.menuOpen}
            onClick={() =>
              setOpenPath((prev) => (prev === pathname ? null : pathname))
            }
            className="inline-flex size-10 items-center justify-center rounded-lg border border-border bg-white text-green-900 transition-colors hover:bg-green-50 hover:text-green-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-green-700"
          >
            {menuOpen ? (
              <X className="size-4.5" aria-hidden="true" />
            ) : (
              <Menu className="size-4.5" aria-hidden="true" />
            )}
          </button>
        </div>
      </div>

      {/* Mobile full-width dropdown drawer */}
      <AnimatePresence initial={false}>
        {menuOpen && (
          <motion.nav
            id="mobile-nav-drawer"
            aria-label={copy.nav.mainLabel}
            initial={prefersReduced ? false : { opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={prefersReduced ? undefined : { opacity: 0, height: 0 }}
            transition={{ duration: 0.48, ease: FLUENT_EASE }}
            className="max-h-[calc(100svh-4rem)] overflow-y-auto overscroll-contain border-t border-border bg-white shadow-[0_16px_40px_-20px_rgba(18,51,43,0.22)] lg:hidden"
          >
            <div className="mx-auto max-w-[1200px] divide-y divide-border/70 px-4 sm:px-6">
              {navItems.map((item) =>
                item.mega ? (
                  <div key={item.to}>
                    <div className="flex items-center justify-between gap-2">
                      <NavLink
                        to={item.to}
                        end={item.end}
                        onClick={() => setOpenPath(null)}
                        className={({ isActive }) =>
                          cn(
                            "flex-1 py-3.5 text-[0.9375rem] transition-colors",
                            isActive
                              ? "font-semibold text-green-700"
                              : "font-medium text-green-900 hover:text-green-700",
                          )
                        }
                      >
                        {item.label}
                      </NavLink>
                      <button
                        type="button"
                        aria-expanded={mobileProductsOpen}
                        aria-label={
                          mobileProductsOpen
                            ? lang === "pl"
                              ? "Zwiń grupy produktów"
                              : "Collapse product families"
                            : lang === "pl"
                              ? "Rozwiń grupy produktów"
                              : "Expand product families"
                        }
                        onClick={() => setMobileProductsOpen((prev) => !prev)}
                        className="inline-flex size-10 shrink-0 items-center justify-center rounded-lg text-brand-muted transition-colors hover:bg-green-50 hover:text-green-700 focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-green-700"
                      >
                        <ChevronDown
                          className={cn(
                            "size-4 transition-transform duration-350 ease-[cubic-bezier(0.22,0.61,0.36,1)]",
                            mobileProductsOpen && "rotate-180",
                          )}
                          aria-hidden="true"
                        />
                      </button>
                    </div>
                    <AnimatePresence initial={false}>
                      {mobileProductsOpen && (
                        <motion.div
                          initial={prefersReduced ? false : { opacity: 0, height: 0 }}
                          animate={{ opacity: 1, height: "auto" }}
                          exit={prefersReduced ? undefined : { opacity: 0, height: 0 }}
                          transition={{ duration: 0.44, ease: FLUENT_EASE }}
                          className="overflow-hidden pb-3"
                        >
                          <div className="space-y-0.5 rounded-xl bg-green-50/70 p-2">
                            {families.map((family) => {
                              const count = getProductsByFamily(family.slug).length;
                              return (
                                <Link
                                  key={family.slug}
                                  to={localePath(lang, `/products/${family.slug}`)}
                                  onClick={() => setOpenPath(null)}
                                  className="flex items-center justify-between gap-3 rounded-lg px-3 py-2.5 text-sm text-green-900 transition-colors hover:bg-white hover:text-green-700"
                                >
                                  <span className="min-w-0 font-medium leading-snug">
                                    {getLocalized(family.name, lang)}
                                  </span>
                                  <span className="shrink-0 tabular-nums text-xs text-brand-muted">
                                    {count}
                                  </span>
                                </Link>
                              );
                            })}
                            <div className="mt-1 flex items-center justify-between gap-2 border-t border-border/70 px-3 pt-2.5 pb-1 text-xs">
                              <Link
                                to={localePath(lang, "/products?view=industry")}
                                onClick={() => setOpenPath(null)}
                                className="font-medium text-brand-muted hover:text-green-700"
                              >
                                {copy.products.tabIndustry}
                              </Link>
                              <Link
                                to={localePath(lang, "/products")}
                                onClick={() => setOpenPath(null)}
                                className="inline-flex items-center gap-1 font-semibold text-green-700"
                              >
                                {copy.home.viewAllProducts}
                                <ArrowRight className="size-3.5" aria-hidden="true" />
                              </Link>
                            </div>
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                ) : (
                  <NavLink
                    key={item.to}
                    to={item.to}
                    end={item.end}
                    onClick={() => setOpenPath(null)}
                    className={({ isActive }) =>
                      cn(
                        "block py-3.5 text-[0.9375rem] transition-colors",
                        isActive
                          ? "font-semibold text-green-700"
                          : "font-medium text-green-900 hover:text-green-700",
                      )
                    }
                  >
                    {item.label}
                  </NavLink>
                ),
              )}
              <div className="py-4">
                <Button
                  to={localePath(lang, "/contact")}
                  variant="primary"
                  size="md"
                  className="w-full rounded-full"
                  onClick={() => setOpenPath(null)}
                >
                  {copy.nav.requestQuote}
                </Button>
              </div>
            </div>
          </motion.nav>
        )}
      </AnimatePresence>
    </header>
  );
}
