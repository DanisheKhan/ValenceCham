import { useState } from "react";
import { company } from "@/data/company";
import { cn } from "@/lib/utils";

/**
 * Displays the brand logo with graceful fallback:
 * light theme: /logo-dark.png -> /logo.png -> text wordmark + molecule-triangle mark
 * dark footer: /logo.png -> text wordmark + molecule-triangle mark
 */
export function BrandLogo({ variant = "light", className }) {
  const sources =
    variant === "light"
      ? [company.logo.light, company.logo.default]
      : [company.logo.default];

  const [sourceIndex, setSourceIndex] = useState(0);
  const showWordmark = sourceIndex >= sources.length;

  const isFooter = variant === "dark";

  if (!showWordmark) {
    return (
      <img
        src={sources[sourceIndex]}
        alt={company.name}
        onError={() => setSourceIndex((prev) => prev + 1)}
        className={cn("h-8 w-auto object-contain", className)}
      />
    );
  }

  return (
    <span className={cn("inline-flex items-center gap-2.5", className)}>
      <svg
        width="26"
        height="26"
        viewBox="0 0 32 32"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
        className="shrink-0"
      >
        <path
          d="M16 5 L27 25 L5 25 Z"
          stroke={isFooter ? "#73E4BF" : "#0F6B4F"}
          strokeWidth="2"
          strokeLinejoin="round"
        />
        <circle cx="16" cy="5" r="3.2" fill={isFooter ? "#73E4BF" : "#0F6B4F"} />
        <circle cx="27" cy="25" r="3.2" fill={isFooter ? "#FFFFFF" : "#73E4BF"} />
        <circle cx="5" cy="25" r="3.2" fill={isFooter ? "#FFFFFF" : "#73E4BF"} />
      </svg>
      <span
        className={cn(
          "text-sm font-bold tracking-[0.14em] uppercase",
          isFooter ? "text-white" : "text-green-900",
        )}
      >
        VALENCE <span className={isFooter ? "text-mint" : "text-green-700"}>CHEM</span>
      </span>
    </span>
  );
}
