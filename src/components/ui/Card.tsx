import type { HTMLAttributes } from "react";
import { cn } from "../../lib/cn";

type Tone = "plain" | "brand" | "ok" | "warn" | "danger";

const TONES: Record<Tone, string> = {
  plain: "bg-surface border-line",
  brand: "bg-brand-soft border-ok-line",
  ok: "bg-ok-soft border-ok-line",
  warn: "bg-warn-soft border-warn-line",
  danger: "bg-danger-soft border-danger-line",
};

/** A bordered panel. Borders, not shadows, separate content; tone tints status panels. */
export function Card({ tone = "plain", className, ...rest }: HTMLAttributes<HTMLDivElement> & { tone?: Tone }) {
  return <div className={cn("rounded-panel border p-4 sm:p-5", TONES[tone], className)} {...rest} />;
}
