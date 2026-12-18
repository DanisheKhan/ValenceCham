import { cn } from "@/lib/utils";

export function Card({ children, className, hoverable = false, ...props }) {
  return (
    <div
      className={cn(
        "rounded-2xl border border-border bg-white p-6",
        hoverable && "vc-card-interactive",
        className,
      )}
      {...props}
    >
      {children}
    </div>
  );
}
