/**
 * Clean, zero-listener geometric 4-node diamond molecule emblem
 * echoing the Website Developer Brief visual motif.
 */
export function MoleculeVisual({ className = "", compact = false }) {
  if (compact) {
    return (
      <svg
        aria-hidden="true"
        viewBox="0 0 180 120"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className={className}
      >
        <line x1="22" y1="60" x2="90" y2="18" stroke="#73E4BF" strokeWidth="1.75" />
        <line x1="90" y1="18" x2="158" y2="60" stroke="#73E4BF" strokeWidth="1.75" />
        <line x1="158" y1="60" x2="90" y2="102" stroke="#73E4BF" strokeWidth="1.75" />
        <line x1="90" y1="102" x2="22" y2="60" stroke="#73E4BF" strokeWidth="1.75" />
        <line
          x1="90"
          y1="18"
          x2="90"
          y2="102"
          stroke="#0F6B4F"
          strokeOpacity="0.28"
          strokeWidth="1.25"
        />
        <line
          x1="22"
          y1="60"
          x2="158"
          y2="60"
          stroke="#0F6B4F"
          strokeOpacity="0.2"
          strokeWidth="1"
          strokeDasharray="3 4"
        />
        <circle cx="22" cy="60" r="6" fill="#73E4BF" />
        <circle cx="90" cy="18" r="6" fill="#0F6B4F" />
        <circle cx="158" cy="60" r="6" fill="#73E4BF" />
        <circle cx="90" cy="102" r="6" fill="#0F6B4F" />
      </svg>
    );
  }

  // Full-width architectural molecular horizon rule for the hero base
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 1200 44"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={`block h-11 w-full ${className}`}
      preserveAspectRatio="xMidYMid slice"
    >
      <line x1="0" y1="22" x2="1200" y2="22" stroke="#CFEBDD" strokeWidth="1" />
      <path
        d="M520 22 L560 7 L600 22 L640 37 L680 22"
        stroke="#73E4BF"
        strokeWidth="1.4"
        fill="none"
      />
      <line x1="180" y1="22" x2="180" y2="10" stroke="#CFEBDD" strokeWidth="1" />
      <line x1="1020" y1="22" x2="1020" y2="34" stroke="#CFEBDD" strokeWidth="1" />
      <circle cx="180" cy="10" r="2.5" fill="#CFEBDD" />
      <circle cx="360" cy="22" r="2.5" fill="#73E4BF" />
      <circle cx="520" cy="22" r="3" fill="#73E4BF" />
      <circle cx="560" cy="7" r="3" fill="#0F6B4F" />
      <circle cx="600" cy="22" r="4" fill="#0F6B4F" />
      <circle cx="640" cy="37" r="3" fill="#0F6B4F" />
      <circle cx="680" cy="22" r="3" fill="#73E4BF" />
      <circle cx="840" cy="22" r="2.5" fill="#73E4BF" />
      <circle cx="1020" cy="34" r="2.5" fill="#CFEBDD" />
    </svg>
  );
}
