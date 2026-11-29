import { cn } from "../../lib/cn";

type Props = {
  value: boolean | null;
  /** Pressing the selected answer again clears it, when clearable. */
  onChange: (value: boolean | null) => void;
  clearable?: boolean;
  labelledBy: string;
  describedBy?: string;
};

/** Two-button Yes / No answer where "not answered" (null) is a real third state. */
export function YesNo({ value, onChange, clearable = true, labelledBy, describedBy }: Props) {
  return (
    <div role="group" aria-labelledby={labelledBy} aria-describedby={describedBy} className="inline-flex gap-2">
      {([true, false] as const).map((option) => {
        const selected = value === option;
        return (
          <button
            key={String(option)}
            type="button"
            aria-pressed={selected}
            onClick={() => onChange(selected && clearable ? null : option)}
            className={cn(
              "min-h-11 min-w-20 rounded-control border px-4 text-base font-semibold transition-colors",
              selected
                ? "border-brand bg-brand-soft text-brand-soft-ink"
                : "border-line-strong bg-surface text-ink hover:bg-surface-sunk",
            )}
          >
            {option ? "Yes" : "No"}
          </button>
        );
      })}
    </div>
  );
}
