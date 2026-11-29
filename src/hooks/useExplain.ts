import { useEffect, useState } from "react";
import type { Confirmations, MatchProfile } from "../../shared/match";
import type { ExplainResult } from "../../shared/schemas";
import { explainScheme } from "../services/api";
import type { Language } from "../types";

export type Explanation = { result: ExplainResult | null; isLoading: boolean; error: string | null };

const IDLE: Explanation = { result: null, isLoading: false, error: null };
const DEBOUNCE_MS = 800; // answers change on every keystroke; wait until the student pauses

/**
 * AI translation of a verified record, only for languages other than English (English shows the
 * verified text as is, with no AI call). Later responses replace earlier ones; stale ones are ignored.
 */
export function useExplain(
  schemeId: string,
  language: Language,
  profile: MatchProfile,
  confirmations: Confirmations,
): Explanation & { retry: () => void } {
  const [state, setState] = useState<Explanation>(IDLE);
  const [attempt, setAttempt] = useState(0);
  const key = JSON.stringify({ schemeId, language, profile, confirmations });

  useEffect(() => {
    if (language === "English") {
      setState(IDLE);
      return;
    }
    let current = true;
    setState((s) => ({ ...s, isLoading: true, error: null }));
    const timer = window.setTimeout(async () => {
      const response = await explainScheme({ schemeId, language, profile, confirmations });
      if (!current) return;
      setState(
        response.ok
          ? { result: response.data, isLoading: false, error: null }
          : { result: null, isLoading: false, error: response.error.message },
      );
    }, DEBOUNCE_MS);
    return () => {
      current = false;
      window.clearTimeout(timer);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps -- key serialises every input, so new object identities don't refetch
  }, [key, attempt]);

  return { ...state, retry: () => setAttempt((n) => n + 1) };
}
