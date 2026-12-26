/**
 * Unified, calm, fluent motion language for Valence Chem.
 * Replaces fast/bouncy springs and sharp snap-out curves across the entire site
 * with a single serene, weighted ease and unhurried durations.
 */

// Gentle acceleration, long silky glide, velvety settle — zero whip or bounce
export const FLUENT_EASE = [0.22, 0.61, 0.36, 1];

// Standard calm durations (seconds)
export const MOTION_DURATION = {
  micro: 0.38,
  base: 0.55,
  route: 0.52,
  reveal: 0.85,
  chart: 1.05,
};

// Shared zero-bounce indicator transition for layoutId tabs, underlines & capsules
export const FLUENT_INDICATOR = {
  duration: 0.5,
  ease: FLUENT_EASE,
};

// Shared scroll-in viewport config
export const VIEWPORT_ONCE = {
  once: true,
  amount: "some",
};

// Ready-to-use Framer Motion transition presets
export const fluentTransition = (duration = MOTION_DURATION.base, delay = 0) => ({
  duration,
  delay,
  ease: FLUENT_EASE,
});
