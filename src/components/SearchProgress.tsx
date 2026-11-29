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
    <div role="status" aria-live="polite" className="bg-white border border-emerald-100 p-4 rounded-2xl flex items-center gap-4">
      <Loader2 className="w-6 h-6 text-emerald-600 animate-spin shrink-0" aria-hidden />
      <div className="flex-1">
        <p className="font-bold text-stone-800">Searching government schemes for you…</p>
        <p className="text-sm text-stone-500">
          {seconds < SLOW_AFTER_SECONDS
            ? "This usually takes about 10–15 seconds."
            : "Still working. The AI service is slower than usual right now."}
        </p>
      </div>
      <span className="text-xs tabular-nums text-stone-400" aria-hidden>
        {seconds}s
      </span>
    </div>
  );
}
