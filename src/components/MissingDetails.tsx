import type { Confirmations, MatchResult } from "../../shared/match";
import type { SchemeRecord } from "../../shared/schemeRecord";
import type { AnswerPatch, Answers } from "../lib/studentFields";
import { StudentQuestion } from "./StudentQuestion";

type Props = {
  record: SchemeRecord;
  match: MatchResult;
  answers: Answers;
  confirmations: Confirmations;
  onAnswer: (patch: AnswerPatch) => void;
  onConfirm: (conditionId: string, value: boolean | null) => void;
};

/**
 * Progressive questions: only what this scheme's mandatory rules still need. Answers save on the
 * device and the verdict updates straight away (the matcher re-runs on every render).
 */
export function MissingDetails({ record, match, answers, confirmations, onAnswer, onConfirm }: Props) {
  const conditions = (record.rules.other_conditions ?? []).filter((c) => c.mandatory && confirmations[c.id] === undefined);
  if (match.missingFields.length === 0 && conditions.length === 0) return null;

  return (
    <section aria-labelledby="missing-heading" className="bg-white p-4 rounded-xl border border-amber-200 space-y-5">
      <div>
        <h4 id="missing-heading" className="text-sm font-bold text-amber-900">Answer these to get a clear result</h4>
        <p className="text-xs text-stone-500">Saved on this device only.</p>
      </div>

      {match.missingFields.map((field) => (
        <StudentQuestion key={field} field={field} answers={answers} onAnswer={onAnswer} />
      ))}

      {conditions.map((c) => (
        <div key={c.id} role="group" aria-labelledby={`cond-${c.id}`}>
          <p id={`cond-${c.id}`} className="text-sm font-medium text-stone-700">Does this apply to you? {c.text}</p>
          <div className="mt-1 flex gap-2">
            {([true, false] as const).map((option) => (
              <button
                key={String(option)}
                type="button"
                aria-pressed={confirmations[c.id] === option}
                onClick={() => onConfirm(c.id, option)}
                className="min-w-16 px-4 py-2 rounded-xl border text-sm bg-stone-50 border-stone-200 text-stone-600 hover:border-emerald-300"
              >
                {option ? "Yes" : "No"}
              </button>
            ))}
          </div>
        </div>
      ))}
    </section>
  );
}
