import { AlertCircle } from "lucide-react";
import { describeProfile, missingProfileFields, NOT_PROVIDED } from "../../shared/profile";
import type { EligibilityCheck } from "../hooks/useEligibility";
import { cn } from "../lib/cn";
import { VERDICT_UI, verdictTone } from "../lib/verdict";
import type { UserProfile } from "../services/api";
import { VerdictBadge } from "./VerdictBadge";
import { Button } from "./ui/Button";
import { Skeleton } from "./ui/Skeleton";
import { ErrorState } from "./ui/States";

type Props = {
  check: EligibilityCheck;
  profile: UserProfile;
  onRetry: () => void;
  onEditProfile: () => void;
};

const PANEL = { ok: VERDICT_UI.likely_eligible.panel, warn: VERDICT_UI.needs_details.panel, danger: VERDICT_UI.likely_not_eligible.panel };

/** AI-only (unverified) eligibility. The verdict is capped server-side and labelled unverified here. */
export function EligibilityPanel({ check, profile, onRetry, onEditProfile }: Props) {
  const { result, isAnalyzing, error } = check;
  const missingFields = missingProfileFields(profile);

  if (error && !isAnalyzing) return <ErrorState title="Couldn't check eligibility" message={error} onRetry={onRetry} />;

  if (isAnalyzing || !result) {
    return (
      <section aria-busy="true" className="space-y-3 rounded-panel border border-line bg-surface p-4 sm:p-5">
        <p role="status" className="text-sm text-ink-muted">
          Checking eligibility…
        </p>
        <Skeleton className="h-6 w-40 rounded-full" />
        <Skeleton className="h-4 w-full" />
        <Skeleton className="h-4 w-3/4" />
      </section>
    );
  }

  const tone = verdictTone(result.verdict, false);
  return (
    <section
      aria-labelledby="ai-verdict-heading"
      className={cn(
        "space-y-4 rounded-panel border p-4 sm:p-5",
        tone === "neutral" ? "border-line bg-surface" : PANEL[tone as keyof typeof PANEL],
      )}
    >
      <div className="space-y-2">
        <h2 id="ai-verdict-heading" className="text-sm font-semibold text-ink-muted">
          AI eligibility check (not verified)
        </h2>
        <VerdictBadge verdict={result.verdict} verified={false} className="text-sm" />
      </div>
      <p>{result.reasoning}</p>

      {result.verdict === "needs_details" && missingFields.length > 0 && (
        <div className="space-y-3 rounded-control border border-line bg-surface p-4">
          <p className="text-sm font-semibold">Add these details for a clearer answer:</p>
          <ul className="flex flex-wrap gap-2">
            {missingFields.map((field) => (
              <li key={field} className="rounded-full border border-warn-line bg-warn-soft px-2.5 py-0.5 text-sm text-ink">
                {field}
              </li>
            ))}
          </ul>
          <Button variant="secondary" size="sm" onClick={onEditProfile}>
            Add your details
          </Button>
        </div>
      )}

      {result.missingRequirements.length > 0 && (
        <div className="space-y-2">
          <h3 className="text-sm font-semibold">Still to check</h3>
          <ul className="space-y-1.5">
            {result.missingRequirements.map((m, i) => (
              <li key={i} className="flex gap-2 text-sm">
                <AlertCircle className="mt-0.5 size-4 shrink-0 text-warn" aria-hidden /> {m}
              </li>
            ))}
          </ul>
        </div>
      )}

      <details className="text-sm">
        <summary className="cursor-pointer font-semibold text-brand">Details this was based on</summary>
        <dl className="mt-2 grid grid-cols-[auto_1fr] gap-x-4 gap-y-1">
          {describeProfile(profile).map(([label, value]) => (
            <div key={label} className="contents">
              <dt className="text-ink-muted">{label}</dt>
              <dd className={value === NOT_PROVIDED ? "italic text-warn" : ""}>{value}</dd>
            </div>
          ))}
        </dl>
      </details>
    </section>
  );
}
