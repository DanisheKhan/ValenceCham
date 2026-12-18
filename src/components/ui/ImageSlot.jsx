import { cn } from "@/lib/utils";

/**
 * Reserves a clean visual slot for approved photography (coatings, materials, lab work).
 * When no src is provided, renders a subtle green/white geometric molecular pattern.
 */
export function ImageSlot({
  src,
  alt = "",
  caption,
  aspect = "16/10",
  className,
}) {
  if (!src) {
    return (
      <div
        aria-hidden="true"
        style={{ aspectRatio: aspect }}
        className={cn(
          "relative overflow-hidden rounded-2xl border border-border bg-green-50",
          className,
        )}
      >
        <svg
          className="h-full w-full"
          viewBox="0 0 480 300"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          preserveAspectRatio="xMidYMid slice"
        >
          <defs>
            <pattern
              id="vc-lattice"
              width="64"
              height="64"
              patternUnits="userSpaceOnUse"
            >
              <path
                d="M32 6 L58 32 L32 58 L6 32 Z"
                stroke="#CFEBDD"
                strokeWidth="1"
                fill="none"
              />
              <circle cx="32" cy="6" r="2.2" fill="#73E4BF" />
              <circle cx="58" cy="32" r="1.8" fill="#CFEBDD" />
              <circle cx="32" cy="58" r="2.2" fill="#0F6B4F" fillOpacity="0.28" />
              <circle cx="6" cy="32" r="1.8" fill="#CFEBDD" />
            </pattern>
          </defs>
          <rect width="480" height="300" fill="#F1FBF6" />
          <rect width="480" height="300" fill="url(#vc-lattice)" />
          <line x1="150" y1="150" x2="240" y2="96" stroke="#73E4BF" strokeWidth="1.5" />
          <line x1="240" y1="96" x2="330" y2="150" stroke="#73E4BF" strokeWidth="1.5" />
          <line x1="330" y1="150" x2="240" y2="204" stroke="#73E4BF" strokeWidth="1.5" />
          <line x1="240" y1="204" x2="150" y2="150" stroke="#73E4BF" strokeWidth="1.5" />
          <line x1="240" y1="96" x2="240" y2="204" stroke="#0F6B4F" strokeOpacity="0.25" strokeWidth="1.2" />
          <circle cx="150" cy="150" r="6" fill="#73E4BF" />
          <circle cx="240" cy="96" r="6" fill="#0F6B4F" fillOpacity="0.7" />
          <circle cx="330" cy="150" r="6" fill="#73E4BF" />
          <circle cx="240" cy="204" r="6" fill="#0F6B4F" fillOpacity="0.7" />
        </svg>
      </div>
    );
  }

  return (
    <figure className={cn("overflow-hidden rounded-2xl border border-border bg-white", className)}>
      <img
        src={src}
        alt={alt}
        loading="lazy"
        style={{ aspectRatio: aspect }}
        className="w-full object-cover"
      />
      {caption && (
        <figcaption className="border-t border-border px-4 py-2.5 text-xs text-brand-muted">
          {caption}
        </figcaption>
      )}
    </figure>
  );
}
