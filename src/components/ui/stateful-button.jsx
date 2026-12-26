import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { AlertCircle, Check, Loader2 } from "lucide-react";
import { FLUENT_EASE } from "@/lib/motion";
import { cn } from "@/lib/utils";

/**
 * Adapted from Aceternity UI "stateful-button":
 * - Migrated motion/react -> framer-motion
 * - Strictly controlled by real HTTP status ("idle" | "submitting" | "success" | "error")
 *   so it NEVER fakes success before an endpoint confirms response.ok
 * - Re-themed to Valence Chem green-700 / white (WCAG AA compliant)
 */
export function StatefulButton({
  className,
  status = "idle",
  idleLabel,
  submittingLabel,
  successLabel,
  errorLabel,
  type = "submit",
  disabled,
  ...props
}) {
  const prefersReduced = useReducedMotion();

  const label =
    status === "submitting"
      ? submittingLabel ?? idleLabel
      : status === "success"
        ? successLabel ?? idleLabel
        : status === "error"
          ? errorLabel ?? idleLabel
          : idleLabel;

  const isBusy = status === "submitting";

  return (
    <motion.button
      layout={!prefersReduced}
      type={type}
      disabled={disabled || isBusy}
      whileTap={prefersReduced || isBusy ? undefined : { scale: 0.985 }}
      transition={{
        layout: { duration: 0.45, ease: FLUENT_EASE },
        duration: 0.35,
        ease: FLUENT_EASE,
      }}
      className={cn(
        "relative inline-flex h-12 min-w-[168px] cursor-pointer items-center justify-center gap-2 overflow-hidden rounded-full px-6 text-[0.9375rem] font-medium text-white transition-colors duration-350 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-green-700 disabled:pointer-events-none disabled:opacity-75",
        status === "error"
          ? "bg-[#B42318] hover:bg-[#912018]"
          : "bg-green-700 hover:bg-green-800",
        className,
      )}
      {...props}
    >
      <AnimatePresence mode="popLayout" initial={false}>
        {status === "submitting" && (
          <motion.span
            key="loader"
            initial={prefersReduced ? false : { opacity: 0, scale: 0.85, width: 0 }}
            animate={{ opacity: 1, scale: 1, width: "auto" }}
            exit={prefersReduced ? undefined : { opacity: 0, scale: 0.85, width: 0 }}
            transition={{ duration: 0.35, ease: FLUENT_EASE }}
            className="inline-flex shrink-0"
            aria-hidden="true"
          >
            <Loader2 className="size-4 animate-spin" />
          </motion.span>
        )}
        {status === "success" && (
          <motion.span
            key="check"
            initial={prefersReduced ? false : { opacity: 0, scale: 0.85, width: 0 }}
            animate={{ opacity: 1, scale: 1, width: "auto" }}
            exit={prefersReduced ? undefined : { opacity: 0, scale: 0.85, width: 0 }}
            transition={{ duration: 0.4, ease: FLUENT_EASE }}
            className="inline-flex shrink-0"
            aria-hidden="true"
          >
            <Check className="size-4" strokeWidth={2.5} />
          </motion.span>
        )}
        {status === "error" && (
          <motion.span
            key="error"
            initial={prefersReduced ? false : { opacity: 0, scale: 0.85, width: 0 }}
            animate={{ opacity: 1, scale: 1, width: "auto" }}
            exit={prefersReduced ? undefined : { opacity: 0, scale: 0.85, width: 0 }}
            transition={{ duration: 0.35, ease: FLUENT_EASE }}
            className="inline-flex shrink-0"
            aria-hidden="true"
          >
            <AlertCircle className="size-4" />
          </motion.span>
        )}
      </AnimatePresence>

      <motion.span layout={!prefersReduced} className="whitespace-nowrap">
        {label}
      </motion.span>
    </motion.button>
  );
}
