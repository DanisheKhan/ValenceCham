import { useEffect } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { FLUENT_EASE } from "@/lib/motion";

/**
 * Calm, classic full-viewport loading veil for the landing page.
 * Holds smoothly until the 3D molecule finishes its first rendered frame,
 * then crossfades away cleanly with zero flicker or blocked interaction.
 */
export function HeroLoader({ visible }) {
  const prefersReduced = useReducedMotion();

  useEffect(() => {
    if (!visible) return undefined;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prev;
    };
  }, [visible]);

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          key="vc-hero-loader"
          role="status"
          aria-live="polite"
          aria-label="Loading Valence Chem"
          initial={{ opacity: 1 }}
          exit={{
            opacity: 0,
            transition: { duration: prefersReduced ? 0.2 : 0.72, ease: FLUENT_EASE },
          }}
          className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-white"
        >
          {/* Subtle studio mint glow matching the hero */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_60%_45%_at_50%_50%,rgba(217,245,232,0.45),rgba(241,251,246,0.16)_52%,transparent_80%)]"
          />

          <motion.div
            initial={prefersReduced ? false : { opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={prefersReduced ? undefined : { opacity: 0, y: -4 }}
            transition={{ duration: 0.6, ease: FLUENT_EASE }}
            className="relative z-10 flex flex-col items-center"
          >
            <img
              src="/logo-mark.png"
              alt=""
              width={449}
              height={411}
              aria-hidden="true"
              className="h-12 w-auto select-none object-contain sm:h-14"
            />
            <p className="mt-4 text-[0.75rem] font-bold tracking-[0.22em] text-green-900 uppercase">
              VALENCE <span className="text-green-700">CHEM</span>
            </p>

            {/* Whisper-thin fluent progress hairline */}
            <div
              aria-hidden="true"
              className="mt-5 h-[2px] w-32 overflow-hidden rounded-full bg-green-100"
            >
              <div className="vc-route-loader h-full w-2/5 rounded-full bg-gradient-to-r from-transparent via-green-700 to-mint" />
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
