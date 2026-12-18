import { useEffect, useRef, useState } from "react";
import { useInView, useReducedMotion } from "framer-motion";

/**
 * Smooth GPU-friendly integer count-up triggered once when scrolled into view.
 */
export function CountUp({ to, duration = 900, className = "" }) {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, amount: "some" });
  const prefersReduced = useReducedMotion();
  const [value, setValue] = useState(0);

  useEffect(() => {
    if (!inView || prefersReduced) return;

    let rafId = 0;
    const start = performance.now();

    function frame(now) {
      const progress = Math.min(1, (now - start) / duration);
      // Quartic ease-out for calm laboratory precision
      const eased = 1 - Math.pow(1 - progress, 4);
      setValue(Math.round(to * eased));
      if (progress < 1) {
        rafId = requestAnimationFrame(frame);
      }
    }

    rafId = requestAnimationFrame(frame);
    return () => cancelAnimationFrame(rafId);
  }, [inView, prefersReduced, to, duration]);

  return (
    <span ref={ref} className={`tabular-nums ${className}`}>
      {prefersReduced ? to : value}
    </span>
  );
}
