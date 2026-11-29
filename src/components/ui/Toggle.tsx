import { useId, type ReactNode } from "react";
import { cn } from "../../lib/cn";

type Props = {
  label: ReactNode;
  hint?: ReactNode;
  checked: boolean;
  onChange: (checked: boolean) => void;
  disabled?: boolean;
};

/** An on/off switch with its label. The whole row is the tap target. */
export function Toggle({ label, hint, checked, onChange, disabled }: Props) {
  const id = useId();
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-describedby={hint ? `${id}-hint` : undefined}
      disabled={disabled}
      onClick={() => onChange(!checked)}
      className="group flex w-full min-h-11 items-center justify-between gap-4 rounded-control py-2 text-left disabled:cursor-not-allowed disabled:opacity-60"
    >
      <span>
        <span className="block text-sm font-semibold text-ink">{label}</span>
        {hint && (
          <span id={`${id}-hint`} className="block text-sm text-ink-muted">
            {hint}
          </span>
        )}
      </span>
      <span
        aria-hidden
        className={cn(
          "relative inline-flex h-7 w-12 shrink-0 rounded-full border transition-colors",
          checked ? "bg-brand border-brand" : "bg-surface-sunk border-line-strong",
        )}
      >
        <span
          className={cn(
            "absolute top-0.5 size-5.5 rounded-full shadow-sm transition-transform duration-200",
            checked ? "translate-x-5.5 bg-brand-ink" : "translate-x-0.5 bg-surface",
          )}
        />
      </span>
    </button>
  );
}
