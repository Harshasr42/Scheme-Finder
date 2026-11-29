import { useId } from "react";
import { cn } from "../lib/cn";
import { QUESTIONS, type AnswerPatch, type Answers, type FieldKey } from "../lib/studentFields";
import { NumberField } from "./NumberField";

type Props = { field: FieldKey; answers: Answers; onAnswer: (patch: AnswerPatch) => void };

/** One profile question with its "why we ask" line. Used in the profile form and inline on scheme pages. */
export function StudentQuestion({ field, answers, onAnswer }: Props) {
  const id = useId();
  const q = QUESTIONS[field];

  if (q.kind === "number") {
    return (
      <NumberField
        label={q.label}
        hint={q.why}
        value={q.read(answers)}
        onChange={(v) => onAnswer(q.write(v))}
        min={q.min}
        max={q.max}
        integer={q.integer}
        errorText={q.errorText}
      />
    );
  }

  if (q.kind === "select") {
    return (
      <label className="block" htmlFor={id}>
        <span className="text-sm font-medium text-stone-700">{q.label}</span>
        <span id={`${id}-why`} className="mt-0.5 block text-xs text-stone-500">{q.why}</span>
        <select
          id={id}
          aria-describedby={`${id}-why`}
          value={q.read(answers) ?? ""}
          onChange={(e) => onAnswer(q.write(e.target.value || null))}
          className="mt-1 block w-full rounded-xl border-stone-200 bg-stone-50 px-4 py-2"
        >
          <option value="">Not answered</option>
          {q.options.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
        </select>
      </label>
    );
  }

  // Yes / No. Pressing the selected answer again clears it back to "not answered".
  const value = q.read(answers);
  return (
    <div role="group" aria-labelledby={`${id}-label`} aria-describedby={`${id}-why`}>
      <span id={`${id}-label`} className="text-sm font-medium text-stone-700">{q.label}</span>
      <span id={`${id}-why`} className="mt-0.5 block text-xs text-stone-500">{q.why}</span>
      <div className="mt-1 flex gap-2">
        {([true, false] as const).map((option) => (
          <button
            key={String(option)}
            type="button"
            aria-pressed={value === option}
            onClick={() => onAnswer(q.write(value === option ? null : option))}
            className={cn(
              "min-w-16 px-4 py-2 rounded-xl border text-sm transition-colors",
              value === option ? "bg-emerald-50 border-emerald-300 text-emerald-800 font-medium" : "bg-stone-50 border-stone-200 text-stone-600"
            )}
          >
            {option ? "Yes" : "No"}
          </button>
        ))}
      </div>
    </div>
  );
}
