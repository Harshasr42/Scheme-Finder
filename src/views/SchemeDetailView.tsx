import { ArrowLeft, ExternalLink } from "lucide-react";
import { DocumentChecklist } from "../components/DocumentChecklist";
import { EligibilityPanel } from "../components/EligibilityPanel";
import { NotVerifiedNotice } from "../components/NotVerifiedNotice";
import { OutdatedNotice } from "../components/OutdatedNotice";
import { Badge } from "../components/ui/Badge";
import { Button } from "../components/ui/Button";
import { Skeleton } from "../components/ui/Skeleton";
import type { EligibilityCheck } from "../hooks/useEligibility";
import { LANG_CODE } from "../lib/langCodes";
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

/** An AI search result. Nothing here is verified, and the page says so first. */
export function SchemeDetailView({ scheme, grounded, profile, language, check, onBack, onRetry, onEditProfile }: Props) {
  const links = schemeLinks(scheme, grounded);
  const { result, isAnalyzing } = check;
  return (
    <article className="mx-auto max-w-2xl space-y-8">
      <Button variant="quiet" size="sm" onClick={onBack} className="-ml-3">
        <ArrowLeft aria-hidden /> Back to scholarships
      </Button>

      <header className="space-y-4">
        <div className="flex flex-wrap gap-2">
          <Badge tone="warn">Not verified</Badge>
          <Badge>{scheme.level} scheme</Badge>
          {scheme.category && <Badge>{scheme.category}</Badge>}
        </div>
        <h1 className="text-2xl sm:text-3xl">{scheme.name}</h1>
        {scheme.ministry && <p className="text-ink-muted">{scheme.ministry}</p>}
        <NotVerifiedNotice />
        {!grounded && <OutdatedNotice />}
        <ul className="flex flex-wrap gap-x-5 gap-y-2">
          {links.map((link) => (
            <li key={link.href}>
              <a
                href={link.href}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 font-semibold text-brand underline underline-offset-2 hover:text-brand-hover"
              >
                {link.label} <ExternalLink className="size-4" aria-hidden />
              </a>
            </li>
          ))}
        </ul>
      </header>

      <p className="text-lg">{scheme.description}</p>

      <EligibilityPanel check={check} profile={profile} onRetry={onRetry} onEditProfile={onEditProfile} />

      {language !== "English" && (
        <section aria-labelledby="simple-heading" className="space-y-2 rounded-panel border border-line bg-surface p-4 sm:p-5">
          <h2 id="simple-heading" className="text-lg">
            In {language}
          </h2>
          {isAnalyzing ? (
            <div className="space-y-2">
              <Skeleton className="h-4 w-full" />
              <Skeleton className="h-4 w-5/6" />
            </div>
          ) : result?.simplifiedExplanation ? (
            <p lang={LANG_CODE[language]}>{result.simplifiedExplanation}</p>
          ) : (
            <p className="text-sm text-ink-muted">No explanation available. Try the check again.</p>
          )}
        </section>
      )}
      {language === "English" && result?.simplifiedExplanation && (
        <section aria-labelledby="simple-heading" className="space-y-2">
          <h2 id="simple-heading" className="text-lg">
            In simple words
          </h2>
          <p>{result.simplifiedExplanation}</p>
        </section>
      )}

      <section aria-labelledby="benefits-heading" className="space-y-2">
        <h2 id="benefits-heading" className="text-lg">
          Benefits
        </h2>
        <p>{scheme.benefits}</p>
      </section>

      <section aria-labelledby="criteria-heading" className="space-y-2">
        <h2 id="criteria-heading" className="text-lg">
          Who can apply
        </h2>
        <ul className="list-disc space-y-1.5 pl-5 marker:text-ink-faint">
          {scheme.eligibilityCriteria.map((c, i) => (
            <li key={i}>{c}</li>
          ))}
        </ul>
      </section>

      {!isAnalyzing && result && result.verdict !== "likely_not_eligible" && (
        <DocumentChecklist documents={result.documentChecklist} links={links} />
      )}
    </article>
  );
}
