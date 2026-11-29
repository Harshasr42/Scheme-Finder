import { AlertCircle, ArrowLeft, CheckCircle, Flag, HelpCircle, Languages, XCircle } from "lucide-react";
import { matchScheme, type Confirmations, type Reason, type RuleStatus } from "../../shared/match";
import { toMatchProfile } from "../../shared/profile";
import { unknownFields } from "../../shared/recordFields";
import type { SchemeRecord } from "../../shared/schemeRecord";
import { Disclaimer } from "../components/Disclaimer";
import { DocumentChecklist } from "../components/DocumentChecklist";
import { MissingDetails } from "../components/MissingDetails";
import { SourceQuote } from "../components/SourceQuote";
import { DeadlineBadge, SourceBadge } from "../components/TrustBadges";
import { VerdictBadge } from "../components/VerdictBadge";
import { Badge } from "../components/ui/Badge";
import { Button, buttonStyles } from "../components/ui/Button";
import { Skeleton } from "../components/ui/Skeleton";
import { ErrorState } from "../components/ui/States";
import { useExplain } from "../hooks/useExplain";
import { cn } from "../lib/cn";
import { LANG_CODE } from "../lib/langCodes";
import { reportErrorHref } from "../lib/reportError";
import type { AnswerPatch, Answers } from "../lib/studentFields";
import type { Language } from "../types";

type Props = {
  record: SchemeRecord;
  answers: Answers;
  confirmations: Confirmations;
  language: Language;
  onAnswer: (patch: AnswerPatch) => void;
  onConfirm: (conditionId: string, value: boolean | null) => void;
  onBack: () => void;
};

const STATUS_ICON: Record<RuleStatus, { Icon: typeof CheckCircle; className: string; label: string }> = {
  met: { Icon: CheckCircle, className: "text-ok", label: "Meets" },
  not_met: { Icon: XCircle, className: "text-danger", label: "Doesn't meet" },
  missing: { Icon: HelpCircle, className: "text-warn", label: "Not answered" },
  unconfirmed: { Icon: HelpCircle, className: "text-warn", label: "Not confirmed" },
};

const FIELD_LABELS: Record<string, string> = {
  ministry_or_department: "Ministry or department",
  official_url: "Official scheme page",
  guideline_url: "Guidelines document",
  academic_year: "Academic year",
  fresh_or_renewal: "Fresh or renewal",
  application_open: "Opening date",
  application_deadline: "Deadline",
  deadline_verified_on: "Deadline check date",
  requires_nsp_otr: "Whether NSP One Time Registration is needed",
  benefits: "Benefits",
  documents: "Documents",
  how_to_apply: "How to apply",
  grievance_url: "Grievance link",
};

const linkStyles = "font-semibold text-brand underline underline-offset-2 hover:text-brand-hover";

/** A verified scheme: facts from the official source, verdict from code, AI only for translation. */
export function VerifiedSchemeView({ record, answers, confirmations, language, onAnswer, onConfirm, onBack }: Props) {
  const profile = toMatchProfile(answers.profile, answers.student);
  const match = matchScheme(record, profile, confirmations);
  const explanation = useExplain(record.id, language, profile, confirmations);
  const ai = explanation.result?.ai ?? null;
  const notStated = unknownFields(record).filter((f) => f !== "deadline_verified_on" && f !== "application_open");
  const reportHref = reportErrorHref(record.id, record.name, window.location.href);
  const steps = record.requires_nsp_otr
    ? ["Complete One Time Registration (OTR) on the National Scholarship Portal, if you haven't already.", ...record.how_to_apply]
    : record.how_to_apply;
  const officialLinks = record.official_url
    ? [{ href: record.official_url, label: "Official page", applyLabel: "Go to the official portal" }]
    : [];
  const portal = record.portal === "other" ? "official" : record.portal;

  return (
    <article className="mx-auto max-w-2xl space-y-8">
      <Button variant="quiet" size="sm" onClick={onBack} className="-ml-3">
        <ArrowLeft aria-hidden /> Back to scholarships
      </Button>

      <header className="space-y-4">
        <div className="flex flex-wrap gap-2">
          <Badge tone="brand">Verified</Badge>
          <Badge>{record.level === "central" ? "Central scheme" : `${record.state} scheme`}</Badge>
          {record.academic_year && <Badge>{record.academic_year}</Badge>}
        </div>
        <h1 className="text-2xl sm:text-3xl">{record.name}</h1>
        {record.ministry_or_department && <p className="text-ink-muted">{record.ministry_or_department}</p>}
        <SourceBadge record={record} />
        <Disclaimer />
        <DeadlineBadge record={record} />
      </header>

      {/* Neutral surface so the highlighted source quotes stay legible; the badge carries the verdict colour. */}
      <section aria-labelledby="verdict-heading" className="space-y-5 rounded-panel border border-line bg-surface p-4 sm:p-5">
        <div className="space-y-2">
          <h2 id="verdict-heading" className="sr-only">
            Your result
          </h2>
          <VerdictBadge verdict={match.verdict} verified className="px-3 py-1 text-sm" />
          <p className="text-sm text-ink-muted">Checked against the official rules, using only your answers. Not a final decision.</p>
        </div>
        <ul className="space-y-4">
          {match.reasons.map((reason) => (
            <ReasonRow key={reason.rule} reason={reason} portal={portal} />
          ))}
        </ul>
        <MissingDetails
          record={record}
          match={match}
          answers={answers}
          confirmations={confirmations}
          onAnswer={onAnswer}
          onConfirm={onConfirm}
        />
      </section>

      {language !== "English" && (
        <section aria-labelledby="ai-heading" className="space-y-3 rounded-panel border border-line bg-surface p-4 sm:p-5">
          <h2 id="ai-heading" className="flex items-center gap-2 text-lg">
            <Languages className="size-5 text-brand" aria-hidden /> {language} translation
          </h2>
          <p className="text-sm text-ink-muted">
            Machine translation of the English text on this page. The English text is the verified original.
          </p>
          {explanation.isLoading ? (
            <div role="status" className="space-y-2">
              <span className="sr-only">Translating</span>
              <Skeleton className="h-4 w-full" />
              <Skeleton className="h-4 w-5/6" />
              <Skeleton className="h-4 w-2/3" />
            </div>
          ) : explanation.error ? (
            <ErrorState title="Couldn't translate" message={explanation.error} onRetry={explanation.retry} />
          ) : explanation.result?.aiRejected ? (
            <p className="text-sm">The translation was hidden because it didn't match the verified text. Read the English text below.</p>
          ) : ai ? (
            <div lang={LANG_CODE[language]} className="space-y-3">
              <p>{ai.summary}</p>
              <TranslatedList title="Why" items={ai.reasons} />
              <TranslatedList title="Benefits" items={ai.benefits} />
              <TranslatedList title="Documents" items={ai.documents} />
              <TranslatedList title="How to apply" items={ai.how_to_apply} ordered />
            </div>
          ) : null}
        </section>
      )}

      <section aria-labelledby="benefits-heading" className="space-y-3">
        <h2 id="benefits-heading" className="text-lg">
          Benefits
        </h2>
        <BulletList items={record.benefits} />
      </section>

      <section aria-labelledby="apply-heading" className="space-y-3">
        <h2 id="apply-heading" className="text-lg">
          How to apply
        </h2>
        {steps.length > 0 ? (
          <ol className="space-y-3">
            {steps.map((s, i) => (
              <li key={i} className="flex gap-3">
                <span
                  aria-hidden
                  className="flex size-7 shrink-0 items-center justify-center rounded-full bg-surface-sunk text-sm font-semibold"
                >
                  {i + 1}
                </span>
                <span className="pt-0.5">{s}</span>
              </li>
            ))}
          </ol>
        ) : (
          <NotStated />
        )}
      </section>

      <DocumentChecklist documents={record.documents} links={officialLinks} intro="Listed in the official source:" />

      <section aria-labelledby="help-heading" className="space-y-3 border-t border-line pt-6">
        <h2 id="help-heading" className="text-lg">
          Help and corrections
        </h2>
        {record.grievance_url ? (
          <a href={record.grievance_url} target="_blank" rel="noopener noreferrer" className={linkStyles}>
            Official grievance and helpdesk page
          </a>
        ) : (
          <p className="text-sm text-ink-muted">The official source doesn't give a grievance link.</p>
        )}
        {notStated.length > 0 && (
          <p className="flex gap-2 text-sm text-ink-muted">
            <AlertCircle className="mt-0.5 size-4 shrink-0 text-warn" aria-hidden />
            <span>Not stated in the official source: {notStated.map((f) => FIELD_LABELS[f] ?? f).join(", ")}.</span>
          </p>
        )}
        {reportHref ? (
          <a href={reportHref} target="_blank" rel="noopener noreferrer" className={buttonStyles("secondary", "sm")}>
            <Flag aria-hidden /> Report an error
          </a>
        ) : (
          <Button variant="secondary" size="sm" disabled>
            <Flag aria-hidden /> Report an error (not set up yet)
          </Button>
        )}
      </section>
    </article>
  );
}

/** One rule: the result in plain words, with the official sentence it came from always visible. */
function ReasonRow({ reason, portal }: { reason: Reason; portal: string }) {
  const { Icon, className, label } = STATUS_ICON[reason.status];
  return (
    <li className="flex gap-2.5">
      <Icon className={cn("mt-0.5 size-5 shrink-0", className)} aria-label={label} />
      <div className="min-w-0 space-y-2">
        <p className="font-semibold">
          {reason.text}
          {!reason.mandatory && <span className="ml-2 text-sm font-normal text-ink-muted">(optional rule)</span>}
        </p>
        <SourceQuote quote={reason.source_quote} portal={portal} />
      </div>
    </li>
  );
}

function BulletList({ items }: { items: readonly string[] }) {
  return items.length > 0 ? (
    <ul className="list-disc space-y-1.5 pl-5 marker:text-ink-faint">
      {items.map((b, i) => (
        <li key={i}>{b}</li>
      ))}
    </ul>
  ) : (
    <NotStated />
  );
}

function TranslatedList({ title, items, ordered = false }: { title: string; items: string[]; ordered?: boolean }) {
  if (items.length === 0) return null;
  const List = ordered ? "ol" : "ul";
  return (
    <div>
      <h3 className="text-base font-semibold">{title}</h3>
      <List className={cn("space-y-1 pl-5", ordered ? "list-decimal" : "list-disc")}>
        {items.map((t, i) => (
          <li key={i}>{t}</li>
        ))}
      </List>
    </div>
  );
}

const NotStated = () => <p className="text-sm italic text-ink-muted">Not stated in the official source.</p>;
