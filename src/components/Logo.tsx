/** YojanaSetu mark: an arch bridge ("setu") with its deck and hangers. */
/** compact: on narrow phones show only the mark (the name stays for screen readers). */
export function Logo({ className = "", compact = false }: { className?: string; compact?: boolean }) {
  return (
    <span className={`inline-flex items-center gap-2 ${className}`}>
      <svg viewBox="0 0 28 28" className="size-7" aria-hidden>
        <rect width="28" height="28" rx="7" className="fill-brand" />
        <path
          d="M6 19a8 8 0 0 1 16 0M4 19h20M10 12.5V19M14 11v8M18 12.5V19"
          fill="none"
          strokeWidth="2"
          strokeLinecap="round"
          className="stroke-brand-ink"
        />
      </svg>
      <span className={`text-lg font-bold tracking-tight text-ink ${compact ? "max-[440px]:sr-only" : ""}`}>YojanaSetu</span>
    </span>
  );
}
