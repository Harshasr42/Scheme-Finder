import { useCallback, useRef, useState } from "react";
import { readJson, writeJson } from "../lib/storage";
import { searchSchemes, type Scheme, type UserProfile } from "../services/api";

export type SchemeSearch = {
  schemes: Scheme[];
  /** false when results came from the ungrounded fallback. */
  grounded: boolean;
  isLoading: boolean;
  error: string | null;
};

const LAST_RESULTS_KEY = "lastResults";

/** Last results for this tab, so reloading #/schemes/<id> still finds the scheme. */
function loadLastResults(): Pick<SchemeSearch, "schemes" | "grounded"> {
  const saved = readJson("session", LAST_RESULTS_KEY) as { schemes?: unknown; grounded?: unknown } | undefined;
  return Array.isArray(saved?.schemes) && typeof saved.grounded === "boolean"
    ? { schemes: saved.schemes as Scheme[], grounded: saved.grounded }
    : { schemes: [], grounded: true };
}

export function useSchemeSearch() {
  const [state, setState] = useState<SchemeSearch>(() => ({ ...loadLastResults(), isLoading: false, error: null }));

  // Only the latest request may update state; earlier responses that arrive late are dropped.
  const latest = useRef(0);

  const search = useCallback(async (query: string, profile: UserProfile) => {
    const id = ++latest.current;
    setState((s) => ({ ...s, isLoading: true, error: null }));
    const result = await searchSchemes({ query: query || "Top welfare schemes", profile });
    if (id !== latest.current) return;
    if (result.ok) writeJson("session", LAST_RESULTS_KEY, result.data);
    setState((s) =>
      result.ok
        ? { schemes: result.data.schemes, grounded: result.data.grounded, isLoading: false, error: null }
        : { ...s, schemes: [], isLoading: false, error: result.error.message }
    );
  }, []);

  return { ...state, search };
}
