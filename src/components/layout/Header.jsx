import { useEffect, useState } from "react";
import { Link, NavLink, useLocation } from "react-router-dom";
import { motion, useReducedMotion } from "framer-motion";
import { localePath, useLang, useTranslations } from "@/i18n";
import { Button } from "@/components/ui/Button";
import {
  MobileNav,
  MobileNavHeader,
  MobileNavMenu,
  MobileNavToggle,
  Navbar,
  NavBody,
} from "@/components/ui/resizable-navbar";
import { BrandLogo } from "./BrandLogo";
import { LanguageSwitch } from "./LanguageSwitch";
import { cn } from "@/lib/utils";

export function Header() {
  const lang = useLang();
  const copy = useTranslations();
  const { pathname } = useLocation();
  const prefersReduced = useReducedMotion();

  const [openPath, setOpenPath] = useState(null);
  const [hoveredIdx, setHoveredIdx] = useState(null);
  const menuOpen = openPath === pathname;

  const navItems = [
    { label: copy.nav.home, to: localePath(lang), end: true },
    { label: copy.nav.company, to: localePath(lang, "/company") },
    { label: copy.nav.products, to: localePath(lang, "/products") },
    { label: copy.nav.industries, to: localePath(lang, "/industries") },
    { label: copy.nav.manufacturing, to: localePath(lang, "/manufacturing") },
    { label: copy.nav.contact, to: localePath(lang, "/contact") },
  ];

  // Close mobile drawer on Escape
  useEffect(() => {
    if (!menuOpen) return;
    function handleKeyDown(event) {
      if (event.key === "Escape") setOpenPath(null);
    }
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [menuOpen]);

  return (
    <Navbar>
      {/* Desktop resizable floating navbar */}
      <NavBody>
        <Link
          to={localePath(lang)}
          className="relative z-20 inline-flex shrink-0 items-center rounded-md py-1 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-green-700"
        >
          <BrandLogo variant="light" />
        </Link>

        <nav
          aria-label={copy.nav.mainLabel}
          onMouseLeave={() => setHoveredIdx(null)}
          className="flex items-center gap-0.5"
        >
          {navItems.map((item, idx) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              onMouseEnter={() => setHoveredIdx(idx)}
              className={({ isActive }) =>
                cn(
                  "relative rounded-lg px-3 py-2 text-sm font-medium whitespace-nowrap transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-green-700",
                  isActive
                    ? "text-green-700"
                    : "text-green-900 hover:text-green-700",
                )
              }
            >
              {({ isActive }) => (
                <>
                  {hoveredIdx === idx && !prefersReduced && (
                    <motion.span
                      layoutId="vc-nav-hover"
                      aria-hidden="true"
                      transition={{ type: "spring", stiffness: 420, damping: 34 }}
                      className="absolute inset-0 rounded-lg bg-green-50"
                    />
                  )}
                  {isActive &&
                    (prefersReduced ? (
                      <span
                        aria-hidden="true"
                        className="absolute inset-x-3 bottom-1 h-0.5 rounded-full bg-green-700"
                      />
                    ) : (
                      <motion.span
                        layoutId="vc-nav-active"
                        aria-hidden="true"
                        transition={{ type: "spring", stiffness: 420, damping: 34 }}
                        className="absolute inset-x-3 bottom-1 h-0.5 rounded-full bg-green-700"
                      />
                    ))}
                  <span className="relative z-10">{item.label}</span>
                </>
              )}
            </NavLink>
          ))}
        </nav>

        <div className="relative z-20 flex shrink-0 items-center gap-3">
          <LanguageSwitch />
          <Button to={localePath(lang, "/contact")} variant="primary" size="sm">
            {copy.nav.requestQuote}
          </Button>
        </div>
      </NavBody>

      {/* Mobile resizable navbar */}
      <MobileNav>
        <MobileNavHeader>
          <Link
            to={localePath(lang)}
            className="inline-flex shrink-0 items-center rounded-md py-1 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-green-700"
          >
            <BrandLogo variant="light" />
          </Link>

          <div className="flex items-center gap-2">
            <LanguageSwitch />
            <MobileNavToggle
              isOpen={menuOpen}
              controlsId="mobile-nav-drawer"
              openLabel={copy.nav.menuOpen}
              closeLabel={copy.nav.menuClose}
              onClick={() =>
                setOpenPath((prev) => (prev === pathname ? null : pathname))
              }
            />
          </div>
        </MobileNavHeader>

        <MobileNavMenu isOpen={menuOpen} id="mobile-nav-drawer">
          {navItems.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              onClick={() => setOpenPath(null)}
              className={({ isActive }) =>
                cn(
                  "rounded-lg px-3 py-2.5 text-sm font-medium transition-colors",
                  isActive
                    ? "bg-green-50 text-green-700"
                    : "text-green-900 hover:bg-green-50 hover:text-green-700",
                )
              }
            >
              {item.label}
            </NavLink>
          ))}
          <div className="mt-2 border-t border-border pt-3">
            <Button
              to={localePath(lang, "/contact")}
              variant="primary"
              size="md"
              className="w-full"
              onClick={() => setOpenPath(null)}
            >
              {copy.nav.requestQuote}
            </Button>
          </div>
        </MobileNavMenu>
      </MobileNav>
    </Navbar>
  );
}
