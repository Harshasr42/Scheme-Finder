import type { HTMLAttributes } from "react";
import { cn } from "../../lib/cn";

export type BadgeTone = "neutral" | "ok" | "warn" | "danger" | "brand";

const TONES: Record<BadgeTone, string> = {
  neutral: "bg-surface-sunk text-ink-muted border-line",
  ok: "bg-ok-soft text-ok border-ok-line",
  warn: "bg-warn-soft text-warn border-warn-line",
  danger: "bg-danger-soft text-danger border-danger-line",
  brand: "bg-brand-soft text-brand-soft-ink border-ok-line",
};

/** A short status label. Tone is never the only signal: the text always says what it means. */
export function Badge({ tone = "neutral", className, ...rest }: HTMLAttributes<HTMLSpanElement> & { tone?: BadgeTone }) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-semibold [&_svg]:size-3.5 [&_svg]:shrink-0",
        TONES[tone],
        className,
      )}
      {...rest}
    />
  );
}
