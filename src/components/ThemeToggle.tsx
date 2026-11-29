import { Monitor, Moon, Sun } from "lucide-react";
import type { ThemePref } from "../lib/theme";

const NEXT: Record<ThemePref, ThemePref> = { system: "light", light: "dark", dark: "system" };
const NAMES: Record<ThemePref, string> = { system: "same as device", light: "light", dark: "dark" };
const ICONS = { system: Monitor, light: Sun, dark: Moon };

/** One button that steps through device → light → dark. The label says the current and next setting. */
export function ThemeToggle({ pref, onChange }: { pref: ThemePref; onChange: (pref: ThemePref) => void }) {
  const Icon = ICONS[pref];
  const label = `Theme: ${NAMES[pref]}. Switch to ${NAMES[NEXT[pref]]}`;
  return (
    <button
      type="button"
      onClick={() => onChange(NEXT[pref])}
      aria-label={label}
      title={label}
      className="inline-flex size-11 items-center justify-center rounded-control text-ink-muted transition-colors hover:bg-surface-sunk hover:text-ink"
    >
      <Icon className="size-5" aria-hidden />
    </button>
  );
}
