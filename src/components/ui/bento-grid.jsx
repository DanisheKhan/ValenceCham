import { cn } from "@/lib/utils";

/**
 * Re-themed Aceternity BentoGrid adapted to Valence Chem's minimal light green + white palette.
 */
export function BentoGrid({ className, children }) {
  return (
    <div
      className={cn(
        "grid grid-cols-1 gap-4 md:grid-cols-3",
        className,
      )}
    >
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
        "group/bento flex flex-col justify-between gap-4 rounded-2xl border border-border bg-white p-6 transition-[border-color,box-shadow,transform] duration-200 hover:-translate-y-0.5 hover:border-mint hover:shadow-[var(--shadow-soft)]",
        className,
      )}
    >
      {header}
      <div>
        {icon && <div className="mb-3 text-green-700">{icon}</div>}
        <h3 className="text-base font-semibold text-green-900">{title}</h3>
        {description && (
          <p className="mt-2 text-sm leading-relaxed text-brand-muted">
            {description}
          </p>
        )}
      </div>
    </div>
  );
}
