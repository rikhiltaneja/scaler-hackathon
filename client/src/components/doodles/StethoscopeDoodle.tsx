interface DoodleProps {
  className?: string;
}

export default function StethoscopeDoodle({ className }: DoodleProps) {
  return (
    <svg
      viewBox="0 0 100 100"
      fill="none"
      className={className}
      aria-hidden="true"
      focusable="false"
    >
      <path
        d="M25 10 C25 30 25 40 40 45 C55 50 55 60 55 70"
        stroke="currentColor"
        strokeWidth="4"
        strokeLinecap="round"
      />
      <path d="M75 10 C75 30 75 40 60 45" stroke="currentColor" strokeWidth="4" strokeLinecap="round" />
      <circle cx="25" cy="8" r="5" stroke="currentColor" strokeWidth="3" />
      <circle cx="75" cy="8" r="5" stroke="currentColor" strokeWidth="3" />
      <circle cx="55" cy="78" r="10" stroke="currentColor" strokeWidth="4" />
    </svg>
  );
}
