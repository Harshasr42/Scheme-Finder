import { useEffect, useId, useState, type ReactNode } from "react";

type Props = {
  label: ReactNode;
  value: number | null;
  onChange: (value: number | null) => void;
  min: number;
  max: number;
  integer?: boolean;
  /** Shown when the typed value is outside the allowed range. */
  errorText: string;
  /** Optional helper text under the label. */
  hint?: string;
};

/**
 * Number input that only reports valid values. While the text is invalid it shows an error and
 * reports null ("not provided"), so an out-of-range number is never saved or sent to the API.
 */
export function NumberField({ label, value, onChange, min, max, integer = false, errorText, hint }: Props) {
  const id = useId();
  const [text, setText] = useState(value === null ? "" : String(value));
  const parsed = parseValue(text, min, max, integer);
  const invalid = text.trim() !== "" && parsed === null;
  const describedBy = [hint && `${id}-hint`, invalid && `${id}-error`].filter(Boolean).join(" ") || undefined;

  // Follow outside changes (e.g. "Clear saved details") without wiping invalid text the user is fixing.
  useEffect(() => {
    if (value !== parsed && !(value === null && invalid)) setText(value === null ? "" : String(value));
  }, [value]);

  return (
    <label className="block" htmlFor={id}>
      <span className="text-sm font-medium text-stone-700 flex items-center gap-2">{label}</span>
      {hint && (
        <span id={`${id}-hint`} className="mt-0.5 block text-xs text-stone-500">
          {hint}
        </span>
      )}
      <input
        id={id}
        type="number"
        inputMode={integer ? "numeric" : "decimal"}
        min={min}
        max={max}
        step={integer ? 1 : "any"}
        value={text}
        aria-invalid={invalid}
        aria-describedby={describedBy}
        onChange={(e) => {
          setText(e.target.value);
          onChange(parseValue(e.target.value, min, max, integer));
        }}
        className="mt-1 block w-full rounded-xl border-stone-200 bg-stone-50 px-4 py-2 focus:border-emerald-500 focus:ring-emerald-500 aria-invalid:border-red-400 aria-invalid:bg-red-50"
      />
      {invalid && (
        <span id={`${id}-error`} className="mt-1 block text-xs text-red-600">
          {errorText}
        </span>
      )}
    </label>
  );
}

function parseValue(text: string, min: number, max: number, integer: boolean): number | null {
  if (text.trim() === "") return null;
  const n = Number(text);
  if (!Number.isFinite(n) || n < min || n > max || (integer && !Number.isInteger(n))) return null;
  return n;
}
