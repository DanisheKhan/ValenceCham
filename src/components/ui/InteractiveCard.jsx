import { useCallback, useRef } from "react";
import { cn } from "@/lib/utils";

/**
 * Interactive card wrapper providing:
 * - Cursor-tracking radial emerald spotlight via CSS vars (--mx, --my)
 * - Optional whisper-subtle 3D perspective tilt on fine-pointer desktop only
 * - Zero React re-renders during pointer movement (pure DOM CSS variables)
 */
export function InteractiveCard({
  as: Component = "div",
  tilt = false,
  maxTilt = 2.6,
  className,
  children,
  onPointerMove,
  onPointerLeave,
  ...props
}) {
  const ref = useRef(null);

  const handleMove = useCallback(
    (event) => {
      const el = ref.current;
      if (el && event.pointerType === "mouse") {
        const rect = el.getBoundingClientRect();
        const x = event.clientX - rect.left;
        const y = event.clientY - rect.top;
        el.style.setProperty("--mx", `${x}px`);
        el.style.setProperty("--my", `${y}px`);

        if (tilt && rect.width > 0 && rect.height > 0) {
          const reduced =
            typeof window !== "undefined" &&
            window.matchMedia("(prefers-reduced-motion: reduce)").matches;
          if (!reduced) {
            const nx = x / rect.width - 0.5;
            const ny = y / rect.height - 0.5;
            el.style.setProperty("--rx", `${(-ny * maxTilt * 2).toFixed(2)}deg`);
            el.style.setProperty("--ry", `${(nx * maxTilt * 2).toFixed(2)}deg`);
          }
        }
      }
      onPointerMove?.(event);
    },
    [tilt, maxTilt, onPointerMove],
  );

  const handleLeave = useCallback(
    (event) => {
      const el = ref.current;
      if (el) {
        el.style.setProperty("--rx", "0deg");
        el.style.setProperty("--ry", "0deg");
      }
      onPointerLeave?.(event);
    },
    [onPointerLeave],
  );

  return (
    <Component
      ref={ref}
      onPointerMove={handleMove}
      onPointerLeave={handleLeave}
      className={cn(
        "vc-card-interactive",
        tilt && "vc-card-tilt",
        className,
      )}
      {...props}
    >
      {children}
    </Component>
  );
}
