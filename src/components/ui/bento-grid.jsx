import { cn } from "@/lib/utils";

/**
 * Re-themed Aceternity BentoGrid using Valence Chem's unified card hover signature.
 */
export function BentoGrid({ className, children }) {
  return (
    <div className={cn("grid grid-cols-1 gap-4 md:grid-cols-3", className)}>
      {children}
    </div>
  );
}

export function BentoGridItem({
  className,
  title,
  description,
  header,
  icon,
}) {
  return (
    <div
      className={cn(
        "vc-card-interactive group/bento flex flex-col justify-between gap-4 rounded-2xl p-6",
        className,
      )}
    >
      {header}
      <div>
        {icon && <div className="mb-3 text-green-700">{icon}</div>}
        <h3 className="text-base font-semibold text-green-900 transition-colors group-hover/bento:text-green-700">
          {title}
        </h3>
        {description && (
          <p className="mt-2 text-sm leading-relaxed text-brand-muted">
            {description}
          </p>
        )}
      </div>
    </div>
  );
}
