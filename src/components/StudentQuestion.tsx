import { useId } from "react";
import { QUESTIONS, type AnswerPatch, type Answers, type FieldKey } from "../lib/studentFields";
import { NumberField } from "./NumberField";
import { Field, Select } from "./ui/Field";
import { YesNo } from "./ui/YesNo";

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
      <Field label={q.label} hint={q.why}>
        {({ id: selectId, describedBy }) => (
          <Select
            id={selectId}
            aria-describedby={describedBy}
            value={q.read(answers) ?? ""}
            onChange={(e) => onAnswer(q.write(e.target.value || null))}
          >
            <option value="">Not answered</option>
            {q.options.map((o) => (
              <option key={o.value} value={o.value}>
                {o.label}
              </option>
            ))}
          </Select>
        )}
      </Field>
    );
  }

  return (
    <div className="space-y-1.5">
      <p id={`${id}-label`} className="text-sm font-semibold text-ink">
        {q.label}
      </p>
      <p id={`${id}-why`} className="text-sm text-ink-muted">
        {q.why}
      </p>
      <YesNo value={q.read(answers)} onChange={(v) => onAnswer(q.write(v))} labelledBy={`${id}-label`} describedBy={`${id}-why`} />
    </div>
  );
}
