import { cn } from "@/lib/utils";

export function Card({ children, className, hoverable = false, ...props }) {
  return (
    <div
      className={cn(
        "rounded-2xl border border-border bg-white p-6 transition-[border-color,box-shadow,transform] duration-200",
        hoverable &&
          "hover:-translate-y-0.5 hover:border-mint hover:shadow-[var(--shadow-soft)]",
        className,
      )}
      {...props}
    >
      {children}
    </div>
  );
}
