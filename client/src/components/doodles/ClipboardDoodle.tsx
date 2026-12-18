interface DoodleProps {
  className?: string;
}

export default function ClipboardDoodle({ className }: DoodleProps) {
  return (
    <svg
      viewBox="0 0 100 120"
      fill="none"
      className={className}
      aria-hidden="true"
      focusable="false"
    >
      <rect x="15" y="15" width="70" height="95" rx="8" stroke="currentColor" strokeWidth="4" />
      <rect x="35" y="5" width="30" height="16" rx="4" fill="currentColor" />
      <line
        x1="30"
        y1="45"
        x2="70"
        y2="45"
        stroke="currentColor"
        strokeWidth="4"
        strokeLinecap="round"
      />
      <line
        x1="30"
        y1="62"
        x2="70"
        y2="62"
        stroke="currentColor"
        strokeWidth="4"
        strokeLinecap="round"
      />
      <line
        x1="30"
        y1="79"
        x2="55"
        y2="79"
        stroke="currentColor"
        strokeWidth="4"
        strokeLinecap="round"
      />
      <path
        d="M62 75 L68 83 L82 65"
        stroke="currentColor"
        strokeWidth="4"
        strokeLinecap="round"
        strokeLinejoin="round"
        fill="none"
      />
    </svg>
  );
}
