import { useCallback, useRef, useState } from "react";
import { analyzeEligibility, type EligibilityResult, type Scheme, type UserProfile } from "../services/api";
import type { Language } from "../types";

export type EligibilityCheck = {
  result: EligibilityResult | null;
  isAnalyzing: boolean;
  error: string | null;
};

export function useEligibility() {
  const [state, setState] = useState<EligibilityCheck>({ result: null, isAnalyzing: false, error: null });

  // Only the latest request may update state: opening scheme B after A must never show A's late answer.
  const latest = useRef(0);

  const analyze = useCallback(async (profile: UserProfile, scheme: Scheme, language: Language) => {
    const id = ++latest.current;
    setState({ result: null, isAnalyzing: true, error: null });
    const result = await analyzeEligibility({ profile, scheme, language });
    if (id !== latest.current) return;
    setState(
      result.ok
        ? { result: result.data, isAnalyzing: false, error: null }
        : { result: null, isAnalyzing: false, error: result.error.message },
    );
  }, []);

  return { ...state, analyze };
}
