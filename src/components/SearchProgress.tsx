import { useEffect, useState } from "react";
import { Loader2 } from "lucide-react";

const SLOW_AFTER_SECONDS = 20;

/** Search takes ~10–15s (Gemini + Google Search), so say so instead of leaving bare skeletons. */
export function SearchProgress() {
  const [seconds, setSeconds] = useState(0);

  useEffect(() => {
    const started = Date.now();
    const timer = window.setInterval(() => setSeconds(Math.floor((Date.now() - started) / 1000)), 1000);
    return () => window.clearInterval(timer);
  }, []);

  return (
    <div role="status" aria-live="polite" className="flex items-center gap-3 rounded-panel border border-line bg-surface p-4">
      <Loader2 className="size-5 shrink-0 animate-spin text-brand" aria-hidden />
      <div className="flex-1">
        <p className="font-semibold">Searching government schemes…</p>
        <p className="text-sm text-ink-muted">
          {seconds < SLOW_AFTER_SECONDS
            ? "This usually takes 10 to 15 seconds."
            : "Still working. The search service is slower than usual."}
        </p>
      </div>
      <span className="text-sm tabular-nums text-ink-muted" aria-hidden>
        {seconds}s
      </span>
    </div>
  );
}
