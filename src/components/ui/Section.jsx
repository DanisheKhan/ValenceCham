import { cn } from "@/lib/utils";

export function Section({
  children,
  className,
  innerClassName,
  tone = "white",
  bordered = false,
  spacing = "default",
  id,
  ariaLabelledBy,
}) {
  const bgClass = tone === "tint" ? "bg-green-50" : "bg-white";
  const spacingClass =
    spacing === "tight"
      ? "py-9 md:py-16"
      : spacing === "hero"
        ? "py-12 md:py-24 lg:py-28"
        : "py-12 sm:py-16 md:py-24";

  return (
    <section
      id={id}
      aria-labelledby={ariaLabelledBy}
      className={cn(
        bgClass,
        bordered && "border-t border-border",
        spacingClass,
        className,
      )}
    >
      <div className={cn("mx-auto w-full max-w-[1200px] px-4 sm:px-6 lg:px-8", innerClassName)}>
        {children}
      </div>
    </section>
  );
}
