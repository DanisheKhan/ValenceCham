import { useEffect, useRef, useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { cn } from "@/lib/utils";

/**
 * Adapted from Aceternity UI "pointer-highlight":
 * - Migrated motion/react -> framer-motion
 * - Re-themed to Valence Chem green-700 / mint framing
 * - Uses ResizeObserver (no synchronous setState inside useEffect)
 * - Plays once smoothly and degrades to a crisp static frame under reduced motion
 */
export function PointerHighlight({
  children,
  rectangleClassName,
  pointerClassName,
  containerClassName,
}) {
  const containerRef = useRef(null);
  const [dimensions, setDimensions] = useState({ width: 0, height: 0 });
  const prefersReduced = useReducedMotion();

  useEffect(() => {
    const node = containerRef.current;
    if (!node) return;

    const resizeObserver = new ResizeObserver((entries) => {
      for (const entry of entries) {
        const { width, height } = entry.contentRect;
        setDimensions({ width: Math.ceil(width), height: Math.ceil(height) });
      }
    });

    resizeObserver.observe(node);
    return () => resizeObserver.disconnect();
  }, []);

  return (
    <span
      ref={containerRef}
      className={cn("relative inline-block w-fit", containerClassName)}
    >
      <span className="relative z-10">{children}</span>
      {dimensions.width > 0 && dimensions.height > 0 && (
        <span
          aria-hidden="true"
          className="pointer-events-none absolute -inset-x-1.5 -inset-y-0.5 z-0"
        >
          {prefersReduced ? (
            <span
              className={cn(
                "block h-full w-full rounded-[6px] border border-green-700/45 bg-green-100/45",
                rectangleClassName,
              )}
            />
          ) : (
            <>
              <motion.span
                className={cn(
                  "absolute top-0 left-0 block rounded-[6px] border border-green-700/45 bg-green-100/40",
                  rectangleClassName,
                )}
                initial={{ width: 0, height: 0, opacity: 0 }}
                whileInView={{
                  width: dimensions.width + 12,
                  height: dimensions.height + 4,
                  opacity: 1,
                }}
                viewport={{ once: true, amount: "some" }}
                transition={{ duration: 0.72, ease: [0.22, 1, 0.36, 1] }}
              />
              <motion.span
                className="pointer-events-none absolute top-0 left-0"
                initial={{ opacity: 0, x: 0, y: 0 }}
                whileInView={{
                  opacity: 1,
                  x: dimensions.width + 14,
                  y: dimensions.height + 2,
                }}
                viewport={{ once: true, amount: "some" }}
                style={{ rotate: -90 }}
                transition={{
                  opacity: { duration: 0.18 },
                  x: { duration: 0.72, ease: [0.22, 1, 0.36, 1] },
                  y: { duration: 0.72, ease: [0.22, 1, 0.36, 1] },
                }}
              >
                <PointerIcon
                  className={cn("size-4 text-green-700", pointerClassName)}
                />
              </motion.span>
            </>
          )}
        </span>
      )}
    </span>
  );
}

function PointerIcon({ className }) {
  return (
    <svg
      stroke="currentColor"
      fill="currentColor"
      strokeWidth="1"
      strokeLinecap="round"
      strokeLinejoin="round"
      viewBox="0 0 16 16"
      className={className}
      xmlns="http://www.w3.org/2000/svg"
    >
      <path d="M14.082 2.182a.5.5 0 0 1 .103.557L8.528 15.467a.5.5 0 0 1-.917-.007L5.57 10.694.803 8.652a.5.5 0 0 1-.006-.916l12.728-5.657a.5.5 0 0 1 .556.103z" />
    </svg>
  );
}
