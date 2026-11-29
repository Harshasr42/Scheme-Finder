import type { Confirmations, MatchResult } from "../../shared/match";
import type { SchemeRecord } from "../../shared/schemeRecord";
import type { AnswerPatch, Answers } from "../lib/studentFields";
import { StudentQuestion } from "./StudentQuestion";
import { YesNo } from "./ui/YesNo";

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
    <section aria-labelledby="missing-heading" className="space-y-5 rounded-control border border-line bg-paper p-4">
      <div>
        <h3 id="missing-heading" className="text-base font-semibold">
          Answer these to get a clear result
        </h3>
        <p className="text-sm text-ink-muted">Your result updates as you answer. Saved on this device only.</p>
      </div>

      {match.missingFields.map((field) => (
        <StudentQuestion key={field} field={field} answers={answers} onAnswer={onAnswer} />
      ))}

      {conditions.map((c) => (
        <div key={c.id} className="space-y-1.5">
          <p id={`cond-${c.id}`} className="text-sm font-semibold">
            Does this apply to you? {c.text}
          </p>
          <YesNo value={confirmations[c.id] ?? null} onChange={(v) => onConfirm(c.id, v)} clearable={false} labelledBy={`cond-${c.id}`} />
        </div>
      ))}
    </section>
  );
}
