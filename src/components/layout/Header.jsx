import { useEffect, useState } from "react";
import { Link, NavLink, useLocation } from "react-router-dom";
import {
  AnimatePresence,
  motion,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
} from "framer-motion";
import { Menu, X } from "lucide-react";
import { localePath, useLang, useTranslations } from "@/i18n";
import { Button } from "@/components/ui/Button";
import { BrandLogo } from "./BrandLogo";
import { LanguageSwitch } from "./LanguageSwitch";
import { cn } from "@/lib/utils";

const SPRING_SOFT = { stiffness: 120, damping: 26, mass: 0.75 };
const DRAWER_EASE = [0.16, 1, 0.3, 1];

/**
 * Ultra-smooth continuous scroll-linked navbar:
 * - Progress scrubs 1:1 through scrollY [0, 120] via a damped spring (no threshold snap)
 * - Corner radius interpolates 0 -> 32px (exact h-16/2 pill radius) so rounding glides
 *   evenly across the entire scroll instead of snapping at 9999px
 * - Full-width backing morphs via GPU transform + opacity shadow/border layers (zero jitter)
 */
export function Header() {
  const lang = useLang();
  const copy = useTranslations();
  const { pathname } = useLocation();
  const prefersReduced = useReducedMotion();
  const { scrollY } = useScroll();

  const [openPath, setOpenPath] = useState(null);
  const [hoveredIdx, setHoveredIdx] = useState(null);
  const [pillInset, setPillInset] = useState(() => {
    if (typeof window === "undefined") return 140;
    return Math.max(20, Math.round((window.innerWidth - 996) / 2));
  });
  const menuOpen = openPath === pathname;

  useEffect(() => {
    function updateInset() {
      setPillInset(Math.max(20, Math.round((window.innerWidth - 996) / 2)));
    }
    window.addEventListener("resize", updateInset, { passive: true });
    return () => window.removeEventListener("resize", updateInset);
  }, []);

  // Continuous 0..1 progress smoothed with spring inertia
  const rawProgress = useTransform(scrollY, [0, 120], [0, 1], { clamp: true });
  const progress = useSpring(rawProgress, SPRING_SOFT);

  // Desktop morph values (0 = full-width flat bar, 1 = compact ~996px floating pill)
  const desktopMarginX = useTransform(progress, [0, 1], [0, pillInset]);
  const desktopY = useTransform(progress, [0, 1], [0, 10]);
  const desktopRadius = useTransform(progress, [0, 1], [0, 32]);
  const flatBorderOpacity = useTransform(progress, [0, 0.65], [1, 0]);
  const pillChromeOpacity = useTransform(progress, [0.15, 1], [0, 1]);

  // Mobile morph values
  const mobileMarginX = useTransform(progress, [0, 1], [0, 10]);
  const mobileY = useTransform(progress, [0, 1], [0, 8]);
  const mobileRadius = useTransform(progress, [0, 1], [0, 28]);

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
    <header className="sticky inset-x-0 top-0 z-40 h-16 w-full">
      {/* Desktop: continuous silky bar -> floating pill */}
      <div className="hidden h-full w-full lg:block">
        <motion.div
          style={
            prefersReduced
              ? undefined
              : {
                  marginLeft: desktopMarginX,
                  marginRight: desktopMarginX,
                  y: desktopY,
                  borderRadius: desktopRadius,
                }
          }
          className={cn(
            "relative mx-auto h-16 max-w-[1920px] bg-white/95 backdrop-blur-md will-change-transform",
            prefersReduced && "border-b border-border",
          )}
        >
          {/* Full-width bottom border layer (fades out gently as pill emerges) */}
          {!prefersReduced && (
            <motion.span
              aria-hidden="true"
              style={{ opacity: flatBorderOpacity }}
              className="pointer-events-none absolute inset-x-0 bottom-0 h-px bg-border"
            />
          )}

          {/* Pill border + layered shadow overlay (GPU opacity only — zero repaint jitter) */}
          {!prefersReduced && (
            <motion.span
              aria-hidden="true"
              style={{
                opacity: pillChromeOpacity,
                borderRadius: desktopRadius,
              }}
              className="pointer-events-none absolute inset-0 border border-border shadow-[0_4px_14px_rgba(18,51,43,0.05),0_20px_44px_-20px_rgba(15,107,79,0.22)]"
            />
          )}

          <div className="relative z-10 mx-auto flex h-full w-full max-w-[1200px] items-center justify-between gap-3 px-5 lg:px-6">
            <Link
              to={localePath(lang)}
              className="inline-flex h-9 shrink-0 items-center rounded-full px-1 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-green-700"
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
                      "relative inline-flex h-9 items-center rounded-full px-2.5 text-[0.8125rem] font-medium whitespace-nowrap transition-colors duration-300 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-green-700",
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
                          transition={{
                            type: "spring",
                            stiffness: 190,
                            damping: 28,
                          }}
                          className="absolute inset-0 rounded-full bg-green-50"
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
                            transition={{
                              type: "spring",
                              stiffness: 190,
                              damping: 28,
                            }}
                            className="absolute inset-x-3 bottom-1 h-0.5 rounded-full bg-green-700"
                          />
                        ))}
                      <span className="relative z-10">{item.label}</span>
                    </>
                  )}
                </NavLink>
              ))}
            </nav>

            <div className="flex shrink-0 items-center gap-2.5">
              <LanguageSwitch />
              <Button
                to={localePath(lang, "/contact")}
                variant="primary"
                size="sm"
                className="h-9 rounded-full px-4 text-[0.8125rem]"
              >
                {copy.nav.requestQuote}
              </Button>
            </div>
          </div>
        </motion.div>
      </div>

      {/* Mobile: same silky continuous bar -> rounded pill (stays flat when menu open) */}
      <motion.div
        style={
          prefersReduced || menuOpen
            ? undefined
            : {
                marginLeft: mobileMarginX,
                marginRight: mobileMarginX,
                y: mobileY,
                borderRadius: mobileRadius,
              }
        }
        className={cn(
          "relative bg-white/95 backdrop-blur-md will-change-transform lg:hidden",
          (prefersReduced || menuOpen) && "border-b border-border",
        )}
      >
        {!prefersReduced && !menuOpen && (
          <>
            <motion.span
              aria-hidden="true"
              style={{ opacity: flatBorderOpacity }}
              className="pointer-events-none absolute inset-x-0 bottom-0 h-px bg-border"
            />
            <motion.span
              aria-hidden="true"
              style={{
                opacity: pillChromeOpacity,
                borderRadius: mobileRadius,
              }}
              className="pointer-events-none absolute inset-0 border border-border shadow-[0_4px_12px_rgba(18,51,43,0.05),0_16px_32px_-16px_rgba(15,107,79,0.2)]"
            />
          </>
        )}

        <div className="relative z-10 flex h-16 w-full items-center justify-between px-5 sm:px-6">
          <Link
            to={localePath(lang)}
            className="inline-flex h-9 shrink-0 items-center rounded-full px-1 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-green-700"
          >
            <BrandLogo variant="light" />
          </Link>

          <div className="flex items-center gap-2">
            <LanguageSwitch />
            <button
              type="button"
              aria-expanded={menuOpen}
              aria-controls="mobile-nav-drawer"
              aria-label={menuOpen ? copy.nav.menuClose : copy.nav.menuOpen}
              onClick={() =>
                setOpenPath((prev) => (prev === pathname ? null : pathname))
              }
              className="inline-flex size-9 items-center justify-center rounded-full border border-border bg-white text-green-900 transition-colors duration-300 hover:bg-green-50 hover:text-green-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-green-700"
            >
              <AnimatePresence mode="wait" initial={false}>
                <motion.span
                  key={menuOpen ? "close" : "open"}
                  initial={{ opacity: 0, rotate: -45, scale: 0.85 }}
                  animate={{ opacity: 1, rotate: 0, scale: 1 }}
                  exit={{ opacity: 0, rotate: 45, scale: 0.85 }}
                  transition={{ duration: 0.24 }}
                  className="inline-flex"
                >
                  {menuOpen ? (
                    <X className="size-4" aria-hidden="true" />
                  ) : (
                    <Menu className="size-4" aria-hidden="true" />
                  )}
                </motion.span>
              </AnimatePresence>
            </button>
          </div>
        </div>

        <AnimatePresence initial={false}>
          {menuOpen && (
            <motion.nav
              id="mobile-nav-drawer"
              aria-label={copy.nav.mainLabel}
              initial={prefersReduced ? false : { opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              exit={prefersReduced ? undefined : { opacity: 0, height: 0 }}
              transition={{ duration: 0.38, ease: DRAWER_EASE }}
              className="overflow-hidden border-t border-border bg-white"
            >
              <div className="mx-auto flex max-w-[1200px] flex-col gap-1 px-5 py-4 sm:px-6">
                {navItems.map((item) => (
                  <NavLink
                    key={item.to}
                    to={item.to}
                    end={item.end}
                    onClick={() => setOpenPath(null)}
                    className={({ isActive }) =>
                      cn(
                        "rounded-full px-4 py-2.5 text-sm font-medium transition-colors duration-300",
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
      </motion.div>
    </header>
  );
}

