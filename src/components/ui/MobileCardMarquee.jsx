import { useState } from "react";
import { Pause, Play } from "lucide-react";
import { useReducedMotion } from "framer-motion";
import { useLang } from "@/i18n";
import { cn } from "@/lib/utils";

/**
 * Reusable GPU-accelerated infinite card marquee designed for compact mobile viewing.
 * - Eliminates tall vertical card stacks on phones so users glance effortlessly across all cards.
 * - Pauses cleanly on touch/hover/focus, plus provides a subtle pause/play toggle pill.
 * - Falls back to a native horizontal scroll-snap carousel when prefers-reduced-motion is set.
 * - Duplicate track is aria-hidden with inert so screen readers & keyboard tab order stay clean.
 */
export function MobileCardMarquee({
  items,
  renderItem,
  durationSeconds = 36,
  cardClassName = "w-[252px]",
  className,
  showControls = true,
  direction = "left",
}) {
  const lang = useLang();
  const prefersReduced = useReducedMotion();
  const [paused, setPaused] = useState(false);

  if (!items?.length) return null;

  if (prefersReduced) {
    return (
      <div
        className={cn(
          "vc-no-scrollbar -mx-4 flex snap-x snap-mandatory gap-3 overflow-x-auto px-4 pb-2",
          className,
        )}
      >
        {items.map((item, idx) => (
          <div key={item.key ?? idx} className={cn("shrink-0 snap-start", cardClassName)}>
            {renderItem(item, idx, false)}
          </div>
        ))}
      </div>
    );
  }

  return (
    <div className={cn("group/marquee relative", className)}>
      <div
        style={{
          "--vc-marquee-duration": `${durationSeconds}s`,
        }}
        className="relative -mx-4 overflow-hidden [mask-image:linear-gradient(to_right,transparent,black_6%,black_94%,transparent)] [-webkit-mask-image:linear-gradient(to_right,transparent,black_6%,black_94%,transparent)]"
      >
        <div
          style={{
            animationPlayState: paused ? "paused" : undefined,
            animationDirection: direction === "right" ? "reverse" : "normal",
          }}
          className="vc-animate-marquee flex w-max flex-nowrap gap-3.5 px-4 py-2 group-hover/marquee:[animation-play-state:paused] group-active/marquee:[animation-play-state:paused] focus-within:[animation-play-state:paused]"
        >
          <div className="flex shrink-0 flex-nowrap items-stretch gap-3.5">
            {items.map((item, idx) => (
              <div key={`a-${item.key ?? idx}`} className={cn("shrink-0", cardClassName)}>
                {renderItem(item, idx, false)}
              </div>
            ))}
          </div>
          <div
            aria-hidden="true"
            inert={true}
            className="flex shrink-0 flex-nowrap items-stretch gap-3.5"
          >
            {items.map((item, idx) => (
              <div key={`b-${item.key ?? idx}`} className={cn("shrink-0", cardClassName)}>
                {renderItem(item, idx, true)}
              </div>
            ))}
          </div>
        </div>
      </div>

      {showControls && (
        <div className="mt-2.5 flex items-center justify-between gap-3">
          <span className="inline-flex items-center gap-1.5 text-[0.6875rem] font-medium text-brand-muted">
            <span
              aria-hidden="true"
              className={cn(
                "size-1.5 rounded-full transition-colors",
                paused ? "bg-border" : "bg-mint",
              )}
            />
            <span>
              {paused
                ? lang === "pl"
                  ? "Wstrzymano"
                  : "Paused"
                : lang === "pl"
                  ? "Przewijanie ciągłe · dotknij, aby zatrzymać"
                  : "Auto-scrolling · hold to pause"}
            </span>
          </span>
          <button
            type="button"
            onClick={() => setPaused((prev) => !prev)}
            aria-label={
              paused
                ? lang === "pl"
                  ? "Wznów przewijanie"
                  : "Resume scrolling"
                : lang === "pl"
                  ? "Wstrzymaj przewijanie"
                  : "Pause scrolling"
            }
            aria-pressed={paused}
            className="inline-flex h-7 items-center gap-1 rounded-full border border-border bg-white px-2.5 text-[0.6875rem] font-medium text-green-900 transition-colors hover:border-green-700/40 hover:text-green-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-green-700"
          >
            {paused ? (
              <Play className="size-3" aria-hidden="true" />
            ) : (
              <Pause className="size-3" aria-hidden="true" />
            )}
            <span>{paused ? (lang === "pl" ? "Start" : "Play") : (lang === "pl" ? "Pauza" : "Pause")}</span>
          </button>
        </div>
      )}
    </div>
  );
}
