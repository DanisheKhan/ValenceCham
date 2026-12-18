import { useEffect } from "react";
import { motion, stagger, useAnimate, useReducedMotion } from "framer-motion";
import { cn } from "@/lib/utils";

/**
 * Adapted from Aceternity UI "text-generate-effect":
 * - Migrated motion/react -> framer-motion
 * - Re-themed to light green + white (no dark:text-white)
 * - Crisp, subtle 0.035s per-word stagger for fast B2B readability
 * - Honors prefers-reduced-motion
 */
export function TextGenerateEffect({
  words,
  className,
  filter = true,
  duration = 0.42,
  staggerDelay = 0.035,
}) {
  const [scope, animate] = useAnimate();
  const prefersReduced = useReducedMotion();
  const wordsArray = words.split(" ");

  useEffect(() => {
    if (prefersReduced || !scope.current) return;
    animate(
      "span",
      {
        opacity: 1,
        y: 0,
        filter: filter ? "blur(0px)" : "none",
      },
      {
        duration,
        delay: stagger(staggerDelay),
        ease: [0.22, 1, 0.36, 1],
      },
    );
  }, [animate, duration, filter, prefersReduced, scope, staggerDelay, words]);

  if (prefersReduced) {
    return <p className={cn(className)}>{words}</p>;
  }

  return (
    <p ref={scope} className={cn(className)}>
      {wordsArray.map((word, idx) => (
        <motion.span
          key={`${word}-${idx}`}
          className="inline-block opacity-0"
          style={{
            transform: "translateY(5px)",
            filter: filter ? "blur(4px)" : "none",
          }}
        >
          {word}
          {idx < wordsArray.length - 1 ? "\u00A0" : ""}
        </motion.span>
      ))}
    </p>
  );
}
