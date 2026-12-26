import { cn } from "@/lib/utils";

/**
 * Uses the official Valence Chem mark cropped from public/logo.png
 * paired with crisp typography for razor-sharp rendering at navbar sizes.
 * Pass `stacked` on spacious dark surfaces (e.g., footer) to render public/logo.png directly.
 */
export function BrandLogo({ variant = "light", stacked = false, className }) {
  const isFooter = variant === "dark";

  if (stacked) {
    return (
      <img
        src="/logo.png"
        alt="Valence Chem"
        width={815}
        height={750}
        className={cn(
          "h-20 w-auto select-none object-contain transition-transform duration-700 ease-[cubic-bezier(0.22,0.61,0.36,1)] hover:scale-[1.015]",
          className,
        )}
      />
    );
  }

  return (
    <span className={cn("group/logo inline-flex items-center gap-2.5", className)}>
      <img
        src="/logo-mark.png"
        alt=""
        width={449}
        height={411}
        aria-hidden="true"
        className="h-7 w-auto shrink-0 select-none object-contain transition-transform duration-700 ease-[cubic-bezier(0.22,0.61,0.36,1)] group-hover/logo:scale-[1.02] sm:h-8"
      />
      <span
        className={cn(
          "whitespace-nowrap text-[0.8125rem] font-bold tracking-[0.11em] uppercase sm:text-sm sm:tracking-[0.14em]",
          isFooter ? "text-white" : "text-green-900",
        )}
      >
        VALENCE{" "}
        <span className={isFooter ? "text-mint" : "text-green-700"}>CHEM</span>
      </span>
    </span>
  );
}
