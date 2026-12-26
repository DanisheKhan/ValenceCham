import { useCallback, useEffect, useRef, useState } from "react";
import { Check, Copy } from "lucide-react";
import { cn } from "@/lib/utils";

/**
 * Compact click-to-copy control with subtle checkmark feedback.
 * Works on dark footer surfaces (variant="dark") and light pages (variant="light").
 */
export function CopyButton({
  value,
  label,
  copiedLabel,
  variant = "light",
  className,
}) {
  const [copied, setCopied] = useState(false);
  const timerRef = useRef(0);

  useEffect(() => {
    return () => {
      if (timerRef.current) window.clearTimeout(timerRef.current);
    };
  }, []);

  const handleCopy = useCallback(async () => {
    try {
      await navigator.clipboard.writeText(value);
      setCopied(true);
      if (timerRef.current) window.clearTimeout(timerRef.current);
      timerRef.current = window.setTimeout(() => setCopied(false), 1800);
    } catch {
      // Fallback via temporary textarea if clipboard API is restricted
      try {
        const area = document.createElement("textarea");
        area.value = value;
        area.style.position = "fixed";
        area.style.opacity = "0";
        document.body.appendChild(area);
        area.select();
        document.execCommand("copy");
        document.body.removeChild(area);
        setCopied(true);
        if (timerRef.current) window.clearTimeout(timerRef.current);
        timerRef.current = window.setTimeout(() => setCopied(false), 1800);
      } catch {
        // silent fallback
      }
    }
  }, [value]);

  const isDark = variant === "dark";

  return (
    <button
      type="button"
      onClick={handleCopy}
      aria-label={copied ? copiedLabel : label}
      title={copied ? copiedLabel : label}
      className={cn(
        "inline-flex size-8 shrink-0 cursor-pointer items-center justify-center rounded-md transition-[background-color,color,transform] duration-200 active:scale-95 focus-visible:outline-2 focus-visible:outline-offset-2 sm:size-6",
        isDark
          ? copied
            ? "bg-mint/20 text-mint focus-visible:outline-mint"
            : "text-white/55 hover:bg-white/10 hover:text-mint focus-visible:outline-mint"
          : copied
            ? "bg-green-100 text-green-700 focus-visible:outline-green-700"
            : "text-brand-muted/75 hover:bg-green-50 hover:text-green-700 focus-visible:outline-green-700",
        className,
      )}
    >
      {copied ? (
        <Check className="size-3.5" strokeWidth={2.4} aria-hidden="true" />
      ) : (
        <Copy className="size-3.5" aria-hidden="true" />
      )}
    </button>
  );
}
