import { Link } from "react-router-dom";
import { ChevronRight } from "lucide-react";
import { cn } from "@/lib/utils";
import { Reveal } from "@/components/ui/Reveal";

/**
 * Shared editorial page header used consistently across every interior route.
 * Keeps vertical spacing, typography scale, breadcrumbs, and hairline rules identical.
 */
export function PageHeader({
  eyebrow,
  title,
  subtitle,
  description,
  breadcrumbs = [],
  actions,
  className,
  children,
}) {
  return (
    <section
      className={cn(
        "border-b border-border bg-gradient-to-b from-white to-green-50/45",
        className,
      )}
    >
      <div className="mx-auto w-full max-w-[1200px] px-5 pt-10 pb-12 sm:px-6 md:pt-14 md:pb-16 lg:px-8">
        {breadcrumbs.length > 0 && (
          <nav aria-label={breadcrumbs[0]?.ariaLabel ?? "Breadcrumb"} className="mb-7">
            <ol className="flex flex-wrap items-center gap-1.5 text-xs text-brand-muted">
              {breadcrumbs.map((crumb, idx) => {
                const isLast = idx === breadcrumbs.length - 1;
                return (
                  <li key={`${crumb.label}-${idx}`} className="inline-flex items-center gap-1.5">
                    {idx > 0 && <ChevronRight className="size-3.5 opacity-60" aria-hidden="true" />}
                    {isLast || !crumb.to ? (
                      <span
                        aria-current={isLast ? "page" : undefined}
                        className={isLast ? "font-medium text-green-900" : undefined}
                      >
                        {crumb.label}
                      </span>
                    ) : (
                      <Link
                        to={crumb.to}
                        className="transition-colors hover:text-green-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-green-700"
                      >
                        {crumb.label}
                      </Link>
                    )}
                  </li>
                );
              })}
            </ol>
          </nav>
        )}

        <Reveal y={10}>
          <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
            <div className="max-w-3xl">
              {eyebrow && (
                <p className="text-[0.7rem] font-semibold tracking-[0.14em] text-green-700 uppercase">
                  {eyebrow}
                </p>
              )}
              <h1 className="mt-2.5 text-[clamp(2rem,3.6vw,2.875rem)] font-semibold leading-[1.1] tracking-[-0.032em] text-green-900">
                {title}
              </h1>
              {subtitle && (
                <p className="mt-3 text-sm font-medium text-green-700">
                  {subtitle}
                </p>
              )}
              {description && (
                <p className="mt-4 max-w-2xl text-[0.96875rem] leading-relaxed text-brand-muted">
                  {description}
                </p>
              )}
            </div>
            {actions && <div className="shrink-0">{actions}</div>}
          </div>
          {children}
        </Reveal>
      </div>
    </section>
  );
}
