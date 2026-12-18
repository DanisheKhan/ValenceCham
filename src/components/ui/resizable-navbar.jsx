import React, { useRef, useState } from "react";
import {
  AnimatePresence,
  motion,
  useMotionValueEvent,
  useReducedMotion,
  useScroll,
} from "framer-motion";
import { Menu, X } from "lucide-react";
import { cn } from "@/lib/utils";

/**
 * Adapted from Aceternity UI "resizable-navbar":
 * - Migrated motion/react -> framer-motion
 * - Light green + white Valence Chem styling (zero dark mode)
 * - Smooth spring transition on scroll from full bar to floating frosted glass pill
 * - Honors prefers-reduced-motion
 */
export function Navbar({ children, className }) {
  const ref = useRef(null);
  const { scrollY } = useScroll();
  const [scrolled, setScrolled] = useState(false);

  useMotionValueEvent(scrollY, "change", (latest) => {
    const next = latest > 56;
    setScrolled((prev) => (prev === next ? prev : next));
  });

  return (
    <header
      ref={ref}
      className={cn("sticky inset-x-0 top-0 z-40 w-full", className)}
    >
      {React.Children.map(children, (child) =>
        React.isValidElement(child)
          ? React.cloneElement(child, { visible: scrolled })
          : child,
      )}
    </header>
  );
}

export function NavBody({ children, className, visible }) {
  const prefersReduced = useReducedMotion();

  return (
    <motion.div
      animate={{
        maxWidth: visible ? 1120 : 1200,
        y: visible ? 10 : 0,
        borderRadius: visible ? 16 : 0,
      }}
      transition={
        prefersReduced
          ? { duration: 0 }
          : {
              type: "spring",
              stiffness: 260,
              damping: 32,
              mass: 0.9,
            }
      }
      className={cn(
        "relative z-50 mx-auto hidden h-16 w-full flex-row items-center justify-between gap-4 border px-6 transition-[background-color,border-color,box-shadow,backdrop-filter] duration-300 lg:flex",
        visible
          ? "rounded-2xl border-border bg-white/88 shadow-[0_2px_8px_rgba(18,51,43,0.05),0_16px_36px_-18px_rgba(15,107,79,0.22)] backdrop-blur-md"
          : "border-transparent border-b-border bg-white/95 backdrop-blur-sm",
        className,
      )}
    >
      {children}
    </motion.div>
  );
}

export function MobileNav({ children, className, visible }) {
  const prefersReduced = useReducedMotion();

  return (
    <motion.div
      animate={{
        y: visible ? 8 : 0,
        width: visible ? "calc(100% - 16px)" : "100%",
        borderRadius: visible ? 14 : 0,
      }}
      transition={
        prefersReduced
          ? { duration: 0 }
          : {
              type: "spring",
              stiffness: 260,
              damping: 32,
            }
      }
      className={cn(
        "relative z-50 mx-auto flex w-full flex-col border transition-[background-color,border-color,box-shadow,backdrop-filter] duration-300 lg:hidden",
        visible
          ? "border-border bg-white/90 shadow-[0_2px_8px_rgba(18,51,43,0.05),0_12px_28px_-14px_rgba(15,107,79,0.22)] backdrop-blur-md"
          : "border-transparent border-b-border bg-white/95 backdrop-blur-sm",
        className,
      )}
    >
      {children}
    </motion.div>
  );
}

export function MobileNavHeader({ children, className }) {
  return (
    <div
      className={cn(
        "flex h-16 w-full flex-row items-center justify-between px-5 sm:px-6",
        className,
      )}
    >
      {children}
    </div>
  );
}

export function MobileNavMenu({ children, className, isOpen, id }) {
  const prefersReduced = useReducedMotion();

  return (
    <AnimatePresence initial={false}>
      {isOpen && (
        <motion.nav
          id={id}
          initial={prefersReduced ? false : { opacity: 0, height: 0 }}
          animate={{ opacity: 1, height: "auto" }}
          exit={prefersReduced ? undefined : { opacity: 0, height: 0 }}
          transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
          className={cn(
            "overflow-hidden border-t border-border bg-white lg:hidden",
            className,
          )}
        >
          <div className="mx-auto flex max-w-[1200px] flex-col gap-1 px-5 py-4 sm:px-6">
            {children}
          </div>
        </motion.nav>
      )}
    </AnimatePresence>
  );
}

export function MobileNavToggle({ isOpen, onClick, controlsId, openLabel, closeLabel }) {
  return (
    <button
      type="button"
      aria-expanded={isOpen}
      aria-controls={controlsId}
      aria-label={isOpen ? closeLabel : openLabel}
      onClick={onClick}
      className="inline-flex size-9 items-center justify-center rounded-lg border border-border bg-white text-green-900 transition-colors hover:bg-green-50 hover:text-green-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-green-700"
    >
      <AnimatePresence mode="wait" initial={false}>
        <motion.span
          key={isOpen ? "close" : "open"}
          initial={{ opacity: 0, rotate: -45, scale: 0.85 }}
          animate={{ opacity: 1, rotate: 0, scale: 1 }}
          exit={{ opacity: 0, rotate: 45, scale: 0.85 }}
          transition={{ duration: 0.14 }}
          className="inline-flex"
        >
          {isOpen ? (
            <X className="size-4" aria-hidden="true" />
          ) : (
            <Menu className="size-4" aria-hidden="true" />
          )}
        </motion.span>
      </AnimatePresence>
    </button>
  );
}
