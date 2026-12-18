import { useEffect, useState } from "react";
import { Link, NavLink, useLocation } from "react-router-dom";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { Menu, X } from "lucide-react";
import { localePath, useLang, useTranslations } from "@/i18n";
import { Button } from "@/components/ui/Button";
import { BrandLogo } from "./BrandLogo";
import { LanguageSwitch } from "./LanguageSwitch";
import { cn } from "@/lib/utils";

/**
 * Clean, timeless full-width architectural navbar built from scratch:
 * - Fixed height h-16, full 100vw width, continuous hairline bottom border at ALL times
 * - Zero shrinking, zero pill morphing, zero transparent flash, zero layout shift
 * - Active link indicator sits flush on the navbar's bottom hairline
 */
export function Header() {
  const lang = useLang();
  const copy = useTranslations();
  const { pathname } = useLocation();
  const prefersReduced = useReducedMotion();

  const [scrolled, setScrolled] = useState(false);
  const [openPath, setOpenPath] = useState(null);
  const menuOpen = openPath === pathname;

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
    if (!menuOpen) return;
    function onKeyDown(event) {
      if (event.key === "Escape") setOpenPath(null);
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [menuOpen]);

  const navItems = [
    { label: copy.nav.home, to: localePath(lang), end: true },
    { label: copy.nav.products, to: localePath(lang, "/products") },
    { label: copy.nav.company, to: localePath(lang, "/company") },
    { label: copy.nav.contact, to: localePath(lang, "/contact") },
  ];

  return (
    <header
      className={cn(
        "sticky inset-x-0 top-0 z-40 w-full border-b border-border bg-white/96 backdrop-blur-md transition-shadow duration-300",
        scrolled && "shadow-[0_6px_24px_-16px_rgba(18,51,43,0.16)]",
      )}
    >
      <div className="mx-auto flex h-16 max-w-[1200px] items-center justify-between gap-6 px-5 sm:px-6 lg:px-8">
        {/* Left: Brand */}
        <Link
          to={localePath(lang)}
          className="inline-flex shrink-0 items-center py-1 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-green-700"
        >
          <BrandLogo variant="light" />
        </Link>

        {/* Center: Clean editorial navigation */}
        <nav
          aria-label={copy.nav.mainLabel}
          className="hidden h-full items-center gap-7 lg:flex"
        >
          {navItems.map((item) => (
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
                  <span
                    aria-hidden="true"
                    className={cn(
                      "pointer-events-none absolute inset-x-0 -bottom-px h-[2px] bg-green-700 transition-opacity duration-250",
                      isActive ? "opacity-100" : "opacity-0",
                    )}
                  />
                </>
              )}
            </NavLink>
          ))}
        </nav>

        {/* Right: Minimal PL / EN + divider + crisp rectangular CTA */}
        <div className="hidden items-center gap-4 lg:flex">
          <LanguageSwitch />
          <span aria-hidden="true" className="h-4 w-px bg-border" />
          <Button
            to={localePath(lang, "/contact")}
            variant="primary"
            size="sm"
            className="h-9 rounded-lg px-4 text-[0.8125rem] font-medium"
          >
            {copy.nav.requestQuote}
          </Button>
        </div>

        {/* Mobile controls */}
        <div className="flex items-center gap-3 lg:hidden">
          <LanguageSwitch />
          <button
            type="button"
            aria-expanded={menuOpen}
            aria-controls="mobile-nav-drawer"
            aria-label={menuOpen ? copy.nav.menuClose : copy.nav.menuOpen}
            onClick={() =>
              setOpenPath((prev) => (prev === pathname ? null : pathname))
            }
            className="inline-flex size-9 items-center justify-center rounded-lg border border-border bg-white text-green-900 transition-colors hover:bg-green-50 hover:text-green-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-green-700"
          >
            {menuOpen ? (
              <X className="size-4" aria-hidden="true" />
            ) : (
              <Menu className="size-4" aria-hidden="true" />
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
            transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
            className="overflow-hidden border-t border-border bg-white lg:hidden"
          >
            <div className="mx-auto max-w-[1200px] divide-y divide-border/70 px-5 sm:px-6">
              {navItems.map((item) => (
                <NavLink
                  key={item.to}
                  to={item.to}
                  end={item.end}
                  onClick={() => setOpenPath(null)}
                  className={({ isActive }) =>
                    cn(
                      "block py-3.5 text-sm transition-colors",
                      isActive
                        ? "font-semibold text-green-700"
                        : "font-medium text-green-900 hover:text-green-700",
                    )
                  }
                >
                  {item.label}
                </NavLink>
              ))}
              <div className="py-4">
                <Button
                  to={localePath(lang, "/contact")}
                  variant="primary"
                  size="md"
                  className="w-full rounded-lg"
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
