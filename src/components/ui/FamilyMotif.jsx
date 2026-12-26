/**
 * Distinct minimalist molecular SVG emblem per product family.
 * Subtle transform/opacity response on parent .group hover.
 */
export function FamilyMotif({ slug, className = "size-11" }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 44 44"
      fill="none"
      className={`shrink-0 transition-transform duration-700 ease-[cubic-bezier(0.22,0.61,0.36,1)] group-hover:scale-[1.02] ${className}`}
    >
      <circle
        cx="22"
        cy="22"
        r="20"
        className="fill-green-50 stroke-border transition-colors duration-500 group-hover:fill-green-100/80 group-hover:stroke-mint"
      />
      {slug === "fuel-additives" && (
        <g className="origin-center transition-transform duration-900 ease-[cubic-bezier(0.22,0.61,0.36,1)] group-hover:rotate-[6deg]">
          <line x1="12" y1="22" x2="32" y2="22" stroke="#73E4BF" strokeWidth="2" />
          <line x1="22" y1="12" x2="22" y2="32" stroke="#0F6B4F" strokeOpacity="0.28" strokeWidth="1.4" />
          <circle cx="13" cy="22" r="3" fill="#0F6B4F" />
          <circle cx="22" cy="22" r="2.2" fill="#73E4BF" />
          <circle cx="31" cy="22" r="3" fill="#0F6B4F" />
          <circle cx="22" cy="13" r="2.2" fill="#73E4BF" />
        </g>
      )}
      {slug === "refinery-chemicals" && (
        <g className="origin-center transition-transform duration-900 ease-[cubic-bezier(0.22,0.61,0.36,1)] group-hover:rotate-[8deg]">
          <polygon
            points="22,11 31.5,16.5 31.5,27.5 22,33 12.5,27.5 12.5,16.5"
            stroke="#73E4BF"
            strokeWidth="1.6"
            strokeLinejoin="round"
          />
          <circle cx="22" cy="11" r="2.3" fill="#0F6B4F" />
          <circle cx="31.5" cy="27.5" r="2.3" fill="#0F6B4F" />
          <circle cx="12.5" cy="27.5" r="2.3" fill="#0F6B4F" />
          <circle cx="22" cy="22" r="2.4" fill="#73E4BF" />
        </g>
      )}
      {slug === "organometallic-catalysts-crosslinkers" && (
        <g className="origin-center transition-transform duration-900 ease-[cubic-bezier(0.22,0.61,0.36,1)] group-hover:rotate-[-6deg]">
          <line x1="22" y1="22" x2="12" y2="14" stroke="#73E4BF" strokeWidth="1.7" />
          <line x1="22" y1="22" x2="32" y2="14" stroke="#73E4BF" strokeWidth="1.7" />
          <line x1="22" y1="22" x2="12" y2="30" stroke="#73E4BF" strokeWidth="1.7" />
          <line x1="22" y1="22" x2="32" y2="30" stroke="#73E4BF" strokeWidth="1.7" />
          <circle cx="22" cy="22" r="4" fill="#0F6B4F" />
          <circle cx="12" cy="14" r="2.3" fill="#73E4BF" />
          <circle cx="32" cy="14" r="2.3" fill="#73E4BF" />
          <circle cx="12" cy="30" r="2.3" fill="#73E4BF" />
          <circle cx="32" cy="30" r="2.3" fill="#73E4BF" />
        </g>
      )}
      {slug === "oil-gas-production-chemicals" && (
        <g>
          <path
            d="M22 11 C22 11 14 21 14 26 A8 8 0 0 0 30 26 C30 21 22 11 22 11 Z"
            stroke="#0F6B4F"
            strokeWidth="1.6"
            fill="#D9F5E8"
          />
          <circle cx="20" cy="26.5" r="2.2" fill="#73E4BF" />
        </g>
      )}
      {slug === "petrochemical-process-chemicals" && (
        <g>
          <path d="M12 26 L18 16 L26 28 L32 18" stroke="#73E4BF" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
          <circle cx="12" cy="26" r="2.3" fill="#0F6B4F" />
          <circle cx="18" cy="16" r="2.3" fill="#73E4BF" />
          <circle cx="26" cy="28" r="2.3" fill="#0F6B4F" />
          <circle cx="32" cy="18" r="2.3" fill="#73E4BF" />
        </g>
      )}
      {slug === "other-specialty-chemicals" && (
        <g>
          <path d="M13 22 L22 13 L31 22 L22 31 Z" stroke="#73E4BF" strokeWidth="1.6" />
          <circle cx="22" cy="13" r="2.4" fill="#0F6B4F" />
          <circle cx="31" cy="22" r="2.4" fill="#73E4BF" />
          <circle cx="22" cy="31" r="2.4" fill="#0F6B4F" />
          <circle cx="13" cy="22" r="2.4" fill="#73E4BF" />
        </g>
      )}
    </svg>
  );
}
