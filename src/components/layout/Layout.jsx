import { Suspense, useEffect } from "react";
import { Outlet, useLocation } from "react-router-dom";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { localePath, useLang, useTranslations } from "@/i18n";
import { Header } from "./Header";
import { Footer } from "./Footer";
import { MobileCTA } from "./MobileCTA";

function ScrollManager() {
  const { pathname, hash } = useLocation();

  useEffect(() => {
    if (hash) {
      const target = document.getElementById(hash.slice(1));
      if (target) {
        target.scrollIntoView();
        return;
      }
    }
    window.scrollTo({ top: 0, left: 0, behavior: "auto" });
  }, [pathname, hash]);

  return null;
}

export function Layout() {
  const lang = useLang();
  const copy = useTranslations();
  const { pathname } = useLocation();
  const prefersReduced = useReducedMotion();

  const contactPath = localePath(lang, "/contact");
  const isContactPage =
    pathname === contactPath || pathname.startsWith(`${contactPath}/`);

  return (
    <div
      className={`flex min-h-screen flex-col bg-white text-green-900 ${
        isContactPage ? "" : "pb-[72px] md:pb-0"
      }`}
    >
      <ScrollManager />
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:rounded-lg focus:bg-green-700 focus:px-4 focus:py-2 focus:text-sm focus:font-medium focus:text-white focus:outline-2 focus:outline-offset-2 focus:outline-green-900"
      >
        {copy.skipToContent}
      </a>
      <Header />
      <main id="main-content" tabIndex={-1} className="flex-1 outline-none">
        <Suspense fallback={<div aria-hidden="true" className="min-h-[60vh] bg-white" />}>
          {prefersReduced ? (
            <Outlet />
          ) : (
            <AnimatePresence mode="wait" initial={false}>
              <motion.div
                key={pathname}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.38, ease: [0.22, 1, 0.36, 1] }}
              >
                <Outlet />
              </motion.div>
            </AnimatePresence>
          )}
        </Suspense>
      </main>
      <Footer />
      <MobileCTA />
    </div>
  );
}
