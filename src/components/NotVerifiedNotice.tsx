import { AlertTriangle } from "lucide-react";

/** Shown above AI search results, which no one has checked against an official source. */
export function NotVerifiedNotice() {
  return (
    <div role="note" className="bg-amber-50 border border-amber-200 p-4 rounded-2xl flex gap-3 text-sm text-amber-900">
      <AlertTriangle className="w-5 h-5 shrink-0" aria-hidden />
      <p>
        <strong>Not verified.</strong> These results come from an AI search, not from our checked list of schemes. Confirm every detail on the official portal.
      </p>
    </div>
  );
}
