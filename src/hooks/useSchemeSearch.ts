import { useCallback, useRef, useState } from "react";
import { searchSchemes, type Scheme, type UserProfile } from "../services/api";

export type SchemeSearch = {
  schemes: Scheme[];
  /** false when results came from the ungrounded fallback. */
  grounded: boolean;
  isLoading: boolean;
  error: string | null;
};

export function useSchemeSearch() {
  const [state, setState] = useState<SchemeSearch>({ schemes: [], grounded: true, isLoading: false, error: null });

  // Only the latest request may update state; earlier responses that arrive late are dropped.
  const latest = useRef(0);

  const search = useCallback(async (query: string, profile: UserProfile) => {
    const id = ++latest.current;
    setState((s) => ({ ...s, isLoading: true, error: null }));
    const result = await searchSchemes({ query: query || "Top welfare schemes", profile });
    if (id !== latest.current) return;
    setState((s) =>
      result.ok
        ? { schemes: result.data.schemes, grounded: result.data.grounded, isLoading: false, error: null }
        : { ...s, schemes: [], isLoading: false, error: result.error.message }
    );
  }, []);

  return { ...state, search };
}
