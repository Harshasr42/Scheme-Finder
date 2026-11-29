import { AlertTriangle } from "lucide-react";

/** Shown above AI search results, which no one has checked against an official source. */
export function NotVerifiedNotice() {
  return (
    <div role="note" className="flex gap-3 rounded-panel border border-warn-line bg-warn-soft p-4 text-sm text-ink">
      <AlertTriangle className="mt-0.5 size-5 shrink-0 text-warn" aria-hidden />
      <p>
        <strong className="font-semibold">Not verified.</strong> These results come from an AI search, not from our checked list of schemes.
        Confirm every detail on the official portal.
      </p>
    </div>
  );
}
