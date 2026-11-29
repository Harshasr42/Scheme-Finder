import { CalendarClock, ShieldCheck } from "lucide-react";
import { deadlineStatus, todayInIndia } from "../../shared/match";
import type { SchemeRecord } from "../../shared/schemeRecord";
import { cn } from "../lib/cn";
import { formatDate } from "../lib/dates";

/** "Source: NSP, last verified 29 Nov 2026", linked to the exact source page. */
export function SourceBadge({ record }: { record: SchemeRecord }) {
  return (
    <p className="flex items-start gap-2 text-sm text-ink-muted">
      <ShieldCheck className="mt-0.5 size-4 shrink-0 text-ok" aria-hidden />
      <span>
        Source:{" "}
        <a
          href={record.source_url}
          target="_blank"
          rel="noopener noreferrer"
          className="font-semibold text-brand underline decoration-1 underline-offset-2 hover:text-brand-hover"
        >
          {record.portal === "other" ? "official page" : record.portal}
        </a>
        , last verified {formatDate(record.last_verified)}
      </span>
    </p>
  );
}

const DEADLINE_TEXT = {
  open: "Applications open",
  not_open_yet: "Not open yet",
  closed: "Closed",
  unverified: "Deadline not verified",
} as const;

const DEADLINE_TONE = {
  open: "border-ok-line bg-ok-soft",
  not_open_yet: "border-line bg-surface",
  closed: "border-line bg-surface-sunk",
  unverified: "border-warn-line bg-warn-soft",
} as const;

/** The deadline with the date it was checked on the portal, or a clear "not verified". Never inferred. */
export function DeadlineBadge({ record }: { record: SchemeRecord }) {
  const status = deadlineStatus(record, todayInIndia());
  const { application_deadline, deadline_verified_on, application_open } = record;
  return (
    <div className={cn("flex items-start gap-2.5 rounded-control border px-3 py-2.5 text-sm", DEADLINE_TONE[status])}>
      <CalendarClock className="mt-0.5 size-4 shrink-0 text-ink-muted" aria-hidden />
      <div>
        <p className="font-semibold text-ink">{DEADLINE_TEXT[status]}</p>
        {status === "unverified" ? (
          <p className="text-ink-muted">Check the current deadline on the official portal before applying.</p>
        ) : (
          <p className="text-ink-muted">
            {application_open && <>Opens {formatDate(application_open)}. </>}
            Last date {formatDate(application_deadline!)} (checked on the portal {formatDate(deadline_verified_on!)}).
          </p>
        )}
      </div>
    </div>
  );
}
