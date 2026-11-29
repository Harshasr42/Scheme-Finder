import { motion } from "motion/react";
import { ArrowRight, CheckCircle, HelpCircle, Info } from "lucide-react";
import { DocumentChecklist } from "../components/DocumentChecklist";
import { EligibilityPanel } from "../components/EligibilityPanel";
import { OutdatedNotice } from "../components/OutdatedNotice";
import { NotVerifiedNotice } from "../components/NotVerifiedNotice";
import type { EligibilityCheck } from "../hooks/useEligibility";
import { schemeLinks } from "../lib/schemeLinks";
import type { Scheme, UserProfile } from "../services/api";
import type { Language } from "../types";

type Props = {
  scheme: Scheme;
  grounded: boolean;
  profile: UserProfile;
  language: Language;
  check: EligibilityCheck;
  onBack: () => void;
  onRetry: () => void;
  onEditProfile: () => void;
};

export function SchemeDetailView({ scheme, grounded, profile, language, check, onBack, onRetry, onEditProfile }: Props) {
  const links = schemeLinks(scheme, grounded);
  const { result, isAnalyzing, error } = check;
  return (
    <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -20 }} className="space-y-6">
      <button onClick={onBack} className="flex items-center gap-2 text-stone-500 hover:text-emerald-600 transition-colors">
        <ArrowRight className="w-4 h-4 rotate-180" /> Back to Dashboard
      </button>

      <NotVerifiedNotice />
      {!grounded && <OutdatedNotice />}

      <div className="bg-white rounded-3xl p-8 shadow-sm border border-stone-100">
        <div className="mb-8">
          <div className="flex justify-between items-start">
            <div>
              <span className="text-xs font-bold uppercase tracking-wider text-emerald-600 bg-emerald-50 px-2 py-1 rounded-md mb-2 inline-block">
                {scheme.ministry}
              </span>
              <h1 className="text-3xl font-display font-bold mb-4">{scheme.name}</h1>
            </div>
            <div className="flex flex-col items-end gap-1 shrink-0">
              {links.map((link) => (
                <a
                  key={link.href}
                  href={link.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-emerald-600 hover:underline text-sm flex items-center gap-1"
                >
                  {link.label} <ArrowRight className="w-3 h-3" />
                </a>
              ))}
            </div>
          </div>
          <p className="text-stone-600 text-lg leading-relaxed">{scheme.description}</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          <div className="space-y-6">
            <section className="bg-blue-50/50 p-6 rounded-3xl border border-blue-100">
              <h3 className="font-bold flex items-center gap-2 mb-3 text-blue-800">
                <HelpCircle className="w-5 h-5" /> Simplified Explanation ({language})
              </h3>
              {isAnalyzing ? (
                <div className="space-y-2">
                  <div className="h-4 w-full bg-blue-100 rounded animate-pulse" />
                  <div className="h-4 w-5/6 bg-blue-100 rounded animate-pulse" />
                </div>
              ) : (
                <p className="text-blue-900 text-sm leading-relaxed font-medium">
                  {result?.simplifiedExplanation || (error ? "Explanation unavailable. Retry the analysis." : "Analysis in progress...")}
                </p>
              )}
            </section>

            <section>
              <h3 className="font-bold flex items-center gap-2 mb-3">
                <CheckCircle className="w-5 h-5 text-emerald-600" /> Benefits
              </h3>
              <p className="text-stone-600 bg-stone-50 p-4 rounded-2xl text-sm italic">{scheme.benefits}</p>
            </section>

            <section>
              <h3 className="font-bold flex items-center gap-2 mb-3">
                <Info className="w-5 h-5 text-blue-600" /> Eligibility Criteria
              </h3>
              <ul className="space-y-2">
                {scheme.eligibilityCriteria.map((c, i) => (
                  <li key={i} className="flex items-start gap-2 text-sm text-stone-600">
                    <div className="w-1.5 h-1.5 rounded-full bg-stone-300 mt-1.5 shrink-0" />
                    {c}
                  </li>
                ))}
              </ul>
            </section>
          </div>

          <div className="space-y-6">
            <EligibilityPanel check={check} profile={profile} onRetry={onRetry} onEditProfile={onEditProfile} />
            {!isAnalyzing && result && result.verdict !== "likely_not_eligible" && (
              <DocumentChecklist documents={result.documentChecklist} links={links} />
            )}
          </div>
        </div>
      </div>
    </motion.div>
  );
}
