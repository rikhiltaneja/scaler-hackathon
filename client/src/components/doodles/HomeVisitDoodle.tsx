interface DoodleProps {
  className?: string;
}

// A house with a small heart inside it — the "home visit, with care"
// motif used across the hero/auth illustrations.
export default function HomeVisitDoodle({ className }: DoodleProps) {
  return (
    <svg
      viewBox="0 0 120 100"
      fill="none"
      className={className}
      aria-hidden="true"
      focusable="false"
    >
      <path
        d="M10 55 L60 15 L110 55"
        stroke="currentColor"
        strokeWidth="4"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <rect x="25" y="55" width="70" height="40" rx="4" stroke="currentColor" strokeWidth="4" />
      <path
        d="M60 80 C55 75 45 70 45 62 C45 56 50 53 55 56 C57 58 58 60 60 62 C62 60 63 58 65 56 C70 53 75 56 75 62 C75 70 65 75 60 80 Z"
        fill="currentColor"
      />
    </svg>
  );
}
