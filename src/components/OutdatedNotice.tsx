import { Clock } from "lucide-react";

/** Shown when results come from the ungrounded fallback (no Google Search). */
export function OutdatedNotice() {
  return (
    <div role="status" className="flex gap-3 rounded-panel border border-warn-line bg-warn-soft p-4 text-sm text-ink">
      <Clock className="mt-0.5 size-5 shrink-0 text-warn" aria-hidden />
      <p>Live search was unavailable, so these results may be out of date. Check the official website before applying.</p>
    </div>
  );
}
