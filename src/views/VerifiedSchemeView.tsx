import { motion } from "motion/react";
import { AlertCircle, ArrowRight, CheckCircle, Flag, HelpCircle, Languages, Loader2, XCircle } from "lucide-react";
import { matchScheme, type Confirmations, type Reason, type RuleStatus } from "../../shared/match";
import { toMatchProfile } from "../../shared/profile";
import { unknownFields } from "../../shared/recordFields";
import type { SchemeRecord } from "../../shared/schemeRecord";
import { Disclaimer } from "../components/Disclaimer";
import { DocumentChecklist } from "../components/DocumentChecklist";
import { ErrorNotice } from "../components/ErrorNotice";
import { MissingDetails } from "../components/MissingDetails";
import { DeadlineBadge, SourceBadge } from "../components/TrustBadges";
import { useExplain } from "../hooks/useExplain";
import { cn } from "../lib/cn";
import { reportErrorHref } from "../lib/reportError";
import type { AnswerPatch, Answers } from "../lib/studentFields";
import { VERDICT_UI } from "../lib/verdict";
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
  met: { Icon: CheckCircle, className: "text-emerald-600", label: "Meets" },
  not_met: { Icon: XCircle, className: "text-red-600", label: "Doesn't meet" },
  missing: { Icon: HelpCircle, className: "text-amber-600", label: "Not answered" },
  unconfirmed: { Icon: HelpCircle, className: "text-amber-600", label: "Not confirmed" },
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

/** A verified scheme: facts from the official source, verdict from code, AI only for translation. */
export function VerifiedSchemeView({ record, answers, confirmations, language, onAnswer, onConfirm, onBack }: Props) {
  const profile = toMatchProfile(answers.profile, answers.student);
  const match = matchScheme(record, profile, confirmations);
  const explanation = useExplain(record.id, language, profile, confirmations);
  const ai = explanation.result?.ai ?? null;
  const verdict = VERDICT_UI[match.verdict];
  const notStated = unknownFields(record).filter((f) => f !== "deadline_verified_on" && f !== "application_open");
  const reportHref = reportErrorHref(record.id, record.name, window.location.href);
  const steps = record.requires_nsp_otr
    ? ["Complete One Time Registration (OTR) on the National Scholarship Portal, if you haven't already.", ...record.how_to_apply]
    : record.how_to_apply;
  const officialLinks = record.official_url ? [{ href: record.official_url, label: "Official page", applyLabel: "Go to the official portal" }] : [];

  return (
    <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -20 }} className="space-y-6">
      <button onClick={onBack} className="flex items-center gap-2 text-stone-500 hover:text-emerald-600 transition-colors">
        <ArrowRight className="w-4 h-4 rotate-180" /> Back to schemes
      </button>

      <article className="bg-white rounded-3xl p-6 sm:p-8 shadow-sm border border-stone-100 space-y-6">
        <header className="space-y-3">
          <span className="text-xs font-bold uppercase tracking-wider text-emerald-700 bg-emerald-50 px-2 py-1 rounded-md inline-block">
            Verified · {record.level === "central" ? "Central" : record.state} scheme
          </span>
          <h1 className="text-3xl font-display font-bold">{record.name}</h1>
          {record.ministry_or_department && <p className="text-stone-600">{record.ministry_or_department}</p>}
          <SourceBadge record={record} />
          <Disclaimer />
          <DeadlineBadge record={record} />
        </header>

        <section aria-labelledby="verdict-heading" className={cn("p-5 rounded-2xl border space-y-4", verdict.panel)}>
          <div className="flex items-center gap-3">
            <div className={cn("w-11 h-11 rounded-full flex items-center justify-center shrink-0", verdict.badge)}>
              <verdict.Icon className="w-6 h-6" aria-hidden />
            </div>
            <div>
              <h2 id="verdict-heading" className="font-bold text-lg">{verdict.label}</h2>
              <p className="text-xs text-stone-600">Checked against the official rules, using only your answers. Not a final decision.</p>
            </div>
          </div>
          <ul className="space-y-2">
            {match.reasons.map((reason) => <ReasonRow key={reason.rule} reason={reason} />)}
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
          <section aria-labelledby="ai-heading" className="p-5 rounded-2xl border border-sky-200 bg-sky-50 space-y-3">
            <h2 id="ai-heading" className="font-bold flex items-center gap-2">
              <Languages className="w-5 h-5 text-sky-700" aria-hidden /> AI translation of verified text ({language})
            </h2>
            <p className="text-xs text-stone-600">Machine translation of the English text on this page. The English text is the verified original.</p>
            {explanation.isLoading ? (
              <p className="text-sm text-stone-600 flex items-center gap-2"><Loader2 className="w-4 h-4 animate-spin" aria-hidden /> Translating…</p>
            ) : explanation.error ? (
              <ErrorNotice title="Couldn't translate" message={explanation.error} onRetry={explanation.retry} />
            ) : explanation.result?.aiRejected ? (
              <p className="text-sm text-stone-700">The translation was hidden because it didn't match the verified text. Please read the English text below.</p>
            ) : ai ? (
              <div className="space-y-3 text-sm text-stone-800">
                <p>{ai.summary}</p>
                <TranslatedList title="Why" items={ai.reasons} />
                <TranslatedList title="Benefits" items={ai.benefits} />
                <TranslatedList title="Documents" items={ai.documents} />
                <TranslatedList title="How to apply" items={ai.how_to_apply} ordered />
              </div>
            ) : null}
          </section>
        )}

        <section aria-labelledby="benefits-heading">
          <h2 id="benefits-heading" className="font-bold text-lg mb-2">Benefits</h2>
          <BulletList items={record.benefits} />
        </section>

        <section aria-labelledby="apply-heading">
          <h2 id="apply-heading" className="font-bold text-lg mb-2">How to apply</h2>
          {steps.length > 0 ? (
            <ol className="list-decimal pl-5 space-y-1 text-sm text-stone-700">{steps.map((s, i) => <li key={i}>{s}</li>)}</ol>
          ) : (
            <NotStated />
          )}
        </section>

        <DocumentChecklist documents={record.documents} links={officialLinks} intro="Documents listed in the official source:" />

        <section aria-labelledby="help-heading" className="space-y-2 text-sm">
          <h2 id="help-heading" className="font-bold text-lg">Help and corrections</h2>
          {record.grievance_url ? (
            <a href={record.grievance_url} target="_blank" rel="noopener noreferrer" className="text-emerald-700 underline">
              Official grievance / helpdesk page
            </a>
          ) : (
            <p className="text-stone-600">The official source doesn't give a grievance link.</p>
          )}
          {notStated.length > 0 && (
            <p className="text-stone-600">
              <AlertCircle className="w-4 h-4 inline mr-1 text-amber-600" aria-hidden />
              Not stated in the official source: {notStated.map((f) => FIELD_LABELS[f] ?? f).join(", ")}.
            </p>
          )}
          {reportHref ? (
            <a href={reportHref} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 px-4 py-2 rounded-xl border border-stone-300 text-stone-700 hover:bg-stone-50">
              <Flag className="w-4 h-4" aria-hidden /> Report an error
            </a>
          ) : (
            <button type="button" disabled className="inline-flex items-center gap-2 px-4 py-2 rounded-xl border border-stone-200 text-stone-400 cursor-not-allowed">
              <Flag className="w-4 h-4" aria-hidden /> Report an error (not set up yet)
            </button>
          )}
        </section>
      </article>
    </motion.div>
  );
}

function ReasonRow({ reason }: { reason: Reason }) {
  const { Icon, className, label } = STATUS_ICON[reason.status];
  return (
    <li className="text-sm text-stone-700 flex gap-2">
      <Icon className={cn("w-4 h-4 mt-0.5 shrink-0", className)} aria-label={label} />
      <div>
        <p>
          {reason.text}
          {!reason.mandatory && <span className="ml-2 text-xs text-stone-500">(optional rule)</span>}
        </p>
        <details className="text-xs text-stone-500">
          <summary className="cursor-pointer">Official wording</summary>
          <blockquote className="mt-1 border-l-2 border-stone-300 pl-2 italic">{reason.source_quote}</blockquote>
        </details>
      </div>
    </li>
  );
}

function BulletList({ items }: { items: readonly string[] }) {
  return items.length > 0 ? <ul className="list-disc pl-5 space-y-1 text-sm text-stone-700">{items.map((b, i) => <li key={i}>{b}</li>)}</ul> : <NotStated />;
}

function TranslatedList({ title, items, ordered = false }: { title: string; items: string[]; ordered?: boolean }) {
  if (items.length === 0) return null;
  const List = ordered ? "ol" : "ul";
  return (
    <div>
      <p className="font-medium">{title}</p>
      <List className={cn("pl-5 space-y-1", ordered ? "list-decimal" : "list-disc")}>{items.map((t, i) => <li key={i}>{t}</li>)}</List>
    </div>
  );
}

const NotStated = () => <p className="text-sm text-stone-500 italic">Not stated in the official source.</p>;
