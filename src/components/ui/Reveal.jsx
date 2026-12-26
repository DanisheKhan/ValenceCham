import { motion, useReducedMotion } from "framer-motion";
import { FLUENT_EASE, MOTION_DURATION, VIEWPORT_ONCE } from "@/lib/motion";
import { cn } from "@/lib/utils";

export function Reveal({
  children,
  className,
  delay = 0,
  y = 8,
  as = "div",
}) {
  const prefersReduced = useReducedMotion();
  const Component = motion[as] ?? motion.div;

  if (prefersReduced) {
    const StaticTag = as;
    return <StaticTag className={className}>{children}</StaticTag>;
  }

  return (
    <Component
      initial={{ opacity: 0, y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={VIEWPORT_ONCE}
      transition={{
        duration: MOTION_DURATION.reveal,
        delay,
        ease: FLUENT_EASE,
      }}
      className={cn(className)}
    >
      {children}
    </Component>
  );
}
