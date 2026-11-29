import { useEffect, useState, type ReactNode } from "react";
import { Field, Input } from "./ui/Field";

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
  const [text, setText] = useState(value === null ? "" : String(value));
  const parsed = parseValue(text, min, max, integer);
  const invalid = text.trim() !== "" && parsed === null;

  // Follow outside changes (e.g. "Clear saved details") without wiping invalid text the user is fixing.
  useEffect(() => {
    if (value !== parsed && !(value === null && invalid)) setText(value === null ? "" : String(value));
    // eslint-disable-next-line react-hooks/exhaustive-deps -- only an outside change of value should reset the text
  }, [value]);

  return (
    <Field label={label} hint={hint} error={invalid ? errorText : undefined}>
      {({ id, describedBy }) => (
        <Input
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
          className="tabular-nums"
        />
      )}
    </Field>
  );
}

function parseValue(text: string, min: number, max: number, integer: boolean): number | null {
  if (text.trim() === "") return null;
  const n = Number(text);
  if (!Number.isFinite(n) || n < min || n > max || (integer && !Number.isInteger(n))) return null;
  return n;
}
