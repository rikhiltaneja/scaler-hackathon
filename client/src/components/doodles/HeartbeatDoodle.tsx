interface DoodleProps {
  className?: string;
}

// Decorative only — never conveys information on its own, so it's
// hidden from assistive tech rather than described.
export default function HeartbeatDoodle({ className }: DoodleProps) {
  return (
    <svg viewBox="0 0 200 60" fill="none" className={className} aria-hidden="true" focusable="false">
      <path
        d="M0 30 H40 L52 12 L64 48 L76 20 L86 30 H200"
        stroke="currentColor"
        strokeWidth="4"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}
