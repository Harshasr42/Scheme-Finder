import { AlertCircle, ArrowRight, Loader2 } from "lucide-react";
import { describeProfile, missingProfileFields, NOT_PROVIDED } from "../../shared/profile";
import type { EligibilityCheck } from "../hooks/useEligibility";
import { cn } from "../lib/cn";
import { VERDICT_UI, verdictLabel } from "../lib/verdict";
import type { UserProfile } from "../services/api";
import { ErrorNotice } from "./ErrorNotice";

type Props = {
  check: EligibilityCheck;
  profile: UserProfile;
  onRetry: () => void;
  onEditProfile: () => void;
};

export function EligibilityPanel({ check, profile, onRetry, onEditProfile }: Props) {
  const { result, isAnalyzing, error } = check;
  const missingFields = missingProfileFields(profile);
  return (
    <div
      className={cn(
        "p-6 rounded-3xl border transition-all",
        isAnalyzing || !result ? "bg-stone-50 border-stone-200" : VERDICT_UI[result.verdict].panel
      )}
    >
      <h3 className="font-bold mb-4 flex items-center justify-between">
        AI Eligibility Analysis
        {isAnalyzing && <Loader2 className="w-4 h-4 animate-spin text-stone-400" />}
      </h3>

      {isAnalyzing ? (
        <div className="space-y-3">
          <div className="h-4 w-full bg-stone-200 rounded animate-pulse" />
          <div className="h-4 w-3/4 bg-stone-200 rounded animate-pulse" />
        </div>
      ) : result ? (
        <div className="space-y-4">
          <VerdictHeading verdict={result.verdict} />

          <p className="text-sm text-stone-700 leading-relaxed">{result.reasoning}</p>

          {result.verdict === "needs_details" && missingFields.length > 0 && (
            <div className="bg-white p-4 rounded-xl border border-amber-200">
              <p className="text-sm font-bold text-amber-900 mb-2">Add these details for a clearer answer:</p>
              <ul className="flex flex-wrap gap-2 mb-3">
                {missingFields.map((field) => (
                  <li key={field} className="text-xs bg-amber-50 text-amber-800 border border-amber-200 px-2 py-1 rounded-md">{field}</li>
                ))}
              </ul>
              <button
                onClick={onEditProfile}
                className="bg-amber-600 text-white px-4 py-2 rounded-xl text-sm font-bold hover:bg-amber-700 transition-colors flex items-center gap-2"
              >
                Complete your profile <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          )}

          {result.missingRequirements.length > 0 && (
            <div className="bg-white/50 p-3 rounded-xl">
              <p className="text-xs font-bold text-stone-500 uppercase mb-2">Needs Verification</p>
              <ul className="space-y-1">
                {result.missingRequirements.map((m, i) => (
                  <li key={i} className="text-xs text-stone-600 flex items-center gap-2">
                    <AlertCircle className="w-3 h-3 text-amber-500" /> {m}
                  </li>
                ))}
              </ul>
            </div>
          )}

          <div className="bg-white/50 p-3 rounded-xl">
            <p className="text-xs font-bold text-stone-500 uppercase mb-2">Based on your details</p>
            <dl className="grid grid-cols-2 gap-x-4 gap-y-1 text-xs">
              {describeProfile(profile).map(([label, value]) => (
                <div key={label} className="contents">
                  <dt className="text-stone-500">{label}</dt>
                  <dd className={value === NOT_PROVIDED ? "text-amber-700 italic" : "text-stone-700"}>{value}</dd>
                </div>
              ))}
            </dl>
          </div>
        </div>
      ) : error ? (
        <ErrorNotice title="Couldn't check eligibility" message={error} onRetry={onRetry} />
      ) : null}
    </div>
  );
}

// This panel only shows AI-only results, which are always unverified.
function VerdictHeading({ verdict }: { verdict: keyof typeof VERDICT_UI }) {
  const { badge, Icon } = VERDICT_UI[verdict];
  const label = verdictLabel(verdict, false);
  return (
    <div className="flex items-center gap-3">
      <div className={cn("w-12 h-12 rounded-full flex items-center justify-center shrink-0", badge)}>
        <Icon className="w-7 h-7" />
      </div>
      <p className="font-bold text-lg">{label}</p>
    </div>
  );
}
