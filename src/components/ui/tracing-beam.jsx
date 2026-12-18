import { useEffect, useId, useRef, useState } from "react";
import {
  motion,
  useMotionValueEvent,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
} from "framer-motion";
import { cn } from "@/lib/utils";

/**
 * Adapted from Aceternity UI "tracing-beam":
 * - Migrated motion/react -> framer-motion
 * - Re-themed cyan/purple gradient -> Valence Chem mint & green-700
 * - Reactive scroll indicator dot via useMotionValueEvent (fixes stock render bug)
 * - Dynamic ResizeObserver height so expanding/filtering sections stay aligned
 */
export function TracingBeam({ children, className }) {
  const ref = useRef(null);
  const contentRef = useRef(null);
  const gradientId = useId().replace(/:/g, "");
  const prefersReduced = useReducedMotion();

  const [svgHeight, setSvgHeight] = useState(0);
  const [hasScrolled, setHasScrolled] = useState(false);

  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start 80%", "end 45%"],
  });

  useMotionValueEvent(scrollYProgress, "change", (latest) => {
    setHasScrolled(latest > 0.02);
  });

  useEffect(() => {
    const node = contentRef.current;
    if (!node) return;
    const ro = new ResizeObserver((entries) => {
      for (const entry of entries) {
        setSvgHeight(Math.max(120, Math.round(entry.contentRect.height)));
      }
    });
    ro.observe(node);
    return () => ro.disconnect();
  }, []);

  const y1 = useSpring(
    useTransform(scrollYProgress, [0, 0.85], [16, svgHeight]),
    { stiffness: 280, damping: 42 },
  );
  const y2 = useSpring(
    useTransform(scrollYProgress, [0, 1], [0, Math.max(0, svgHeight - 160)]),
    { stiffness: 280, damping: 42 },
  );

  return (
    <div ref={ref} className={cn("relative", className)}>
      {!prefersReduced && svgHeight > 0 && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute top-2 -left-6 hidden xl:block"
        >
          <div className="ml-[5px] flex size-3.5 items-center justify-center rounded-full border border-border bg-white">
            <span
              className={cn(
                "size-1.5 rounded-full transition-colors duration-300",
                hasScrolled ? "bg-green-700" : "bg-mint",
              )}
            />
          </div>
          <svg
            viewBox={`0 0 16 ${svgHeight}`}
            width="16"
            height={svgHeight}
            className="ml-1 block"
          >
            <path
              d={`M 8 0 V ${svgHeight}`}
              fill="none"
              stroke="#CFEBDD"
              strokeWidth="1.5"
            />
            <motion.path
              d={`M 8 0 V ${svgHeight}`}
              fill="none"
              stroke={`url(#vc-beam-${gradientId})`}
              strokeWidth="2"
              strokeLinecap="round"
            />
            <defs>
              <motion.linearGradient
                id={`vc-beam-${gradientId}`}
                gradientUnits="userSpaceOnUse"
                x1="0"
                x2="0"
                y1={y1}
                y2={y2}
              >
                <stop stopColor="#73E4BF" stopOpacity="0" />
                <stop offset="0.25" stopColor="#73E4BF" />
                <stop offset="0.65" stopColor="#0F6B4F" />
                <stop offset="1" stopColor="#0F6B4F" stopOpacity="0" />
              </motion.linearGradient>
            </defs>
          </svg>
        </div>
      )}
      <div ref={contentRef}>{children}</div>
    </div>
  );
}
