import { cn } from "@/lib/utils";

/**
 * Crisp inline SVG molecule-triangle mark + wordmark.
 * Eliminates failing 404 image requests to unbundled /logo*.png assets.
 */
export function BrandLogo({ variant = "light", className }) {
  const isFooter = variant === "dark";

  return (
    <span className={cn("group/logo inline-flex items-center gap-2.5", className)}>
      <svg
        width="26"
        height="26"
        viewBox="0 0 32 32"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
        className="shrink-0 transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover/logo:rotate-[12deg]"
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
        VALENCE{" "}
        <span className={isFooter ? "text-mint" : "text-green-700"}>CHEM</span>
      </span>
    </span>
  );
}
