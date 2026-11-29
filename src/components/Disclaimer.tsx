/** Short disclaimer: shown in the footer and on every verified scheme page. */
export const DISCLAIMER =
  "Informational only, not an official government site. Always confirm on the official portal before applying.";

export function Disclaimer({ className = "" }: { className?: string }) {
  return <p className={`text-sm text-ink-muted ${className}`}>{DISCLAIMER}</p>;
}
