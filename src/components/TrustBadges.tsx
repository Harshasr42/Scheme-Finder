import { CalendarClock, ShieldCheck } from "lucide-react";
import { deadlineStatus, todayInIndia } from "../../shared/match";
import type { SchemeRecord } from "../../shared/schemeRecord";
import { cn } from "../lib/cn";
import { formatDate } from "../lib/dates";

/** "Source: NSP, last verified 29 Nov 2026", linked to the exact source page. */
export function SourceBadge({ record }: { record: SchemeRecord }) {
  return (
    <p className="text-sm text-stone-600 flex items-center gap-2">
      <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0" aria-hidden />
      <span>
        Source:{" "}
        <a href={record.source_url} target="_blank" rel="noopener noreferrer" className="underline hover:text-emerald-700">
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

/** The deadline with the date it was checked on the portal, or a clear "not verified". Never inferred. */
export function DeadlineBadge({ record }: { record: SchemeRecord }) {
  const status = deadlineStatus(record, todayInIndia());
  const { application_deadline, deadline_verified_on, application_open } = record;
  return (
    <div className={cn("text-sm rounded-xl border px-3 py-2 flex items-start gap-2", status === "open" ? "bg-emerald-50 border-emerald-200" : status === "unverified" ? "bg-amber-50 border-amber-200" : "bg-stone-50 border-stone-200")}>
      <CalendarClock className="w-4 h-4 mt-0.5 shrink-0 text-stone-500" aria-hidden />
      <div>
        <p className="font-medium text-stone-800">{DEADLINE_TEXT[status]}</p>
        {status === "unverified" ? (
          <p className="text-stone-600">Check the current deadline on the official portal before applying.</p>
        ) : (
          <p className="text-stone-600">
            {application_open && <>Opens {formatDate(application_open)}. </>}
            Last date {formatDate(application_deadline!)} (checked on the portal {formatDate(deadline_verified_on!)}).
          </p>
        )}
      </div>
    </div>
  );
}
