import { AlertCircle } from "lucide-react";

/** Shown when results come from the ungrounded fallback (no Google Search). */
export function OutdatedNotice() {
  return (
    <div role="status" className="bg-amber-50 border border-amber-200 text-amber-900 p-4 rounded-2xl flex items-start gap-3 text-sm">
      <AlertCircle className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
      <p>These results may be outdated. Please verify on the official government website before applying.</p>
    </div>
  );
}
