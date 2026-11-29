import type {
  ApiResult,
  EligibilityRequest,
  EligibilityResult,
  SearchRequest,
  SearchResult,
} from "../../shared/schemas";

export type { EligibilityResult, Scheme, SearchResult, UserProfile, Verdict } from "../../shared/schemas";

const CACHE_PREFIX = "yojanasetu:v3:"; // bump when response shapes change

// Per-tab cache so revisiting a scheme or repeating a search is instant and costs no API call.
function readCache<T>(key: string): T | undefined {
  try {
    const raw = sessionStorage.getItem(CACHE_PREFIX + key);
    return raw ? (JSON.parse(raw) as T) : undefined;
  } catch {
    return undefined;
  }
}

function writeCache(key: string, value: unknown): void {
  try {
    sessionStorage.setItem(CACHE_PREFIX + key, JSON.stringify(value));
  } catch {
    // Storage full or blocked: caching is best-effort.
  }
}

async function postJson<T>(path: string, body: unknown): Promise<ApiResult<T>> {
  const cacheKey = `${path}:${JSON.stringify(body)}`;
  const hit = readCache<T>(cacheKey);
  if (hit !== undefined) return { ok: true, data: hit };

  let response: Response;
  try {
    response = await fetch(path, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
  } catch {
    return { ok: false, error: { code: "NETWORK_ERROR", message: "Couldn't reach the server. Check your connection and try again." } };
  }

  let result: ApiResult<T>;
  try {
    result = (await response.json()) as ApiResult<T>;
  } catch {
    // Non-JSON responses, e.g. a platform timeout page.
    const message = response.status === 504 ? "The request took too long. Please try again." : "Something went wrong. Please try again.";
    return { ok: false, error: { code: "UPSTREAM_ERROR", message } };
  }

  if (result.ok) writeCache(cacheKey, result.data);
  return result;
}

export const searchSchemes = (request: SearchRequest) => postJson<SearchResult>("/api/search", request);

export const analyzeEligibility = (request: EligibilityRequest) => postJson<EligibilityResult>("/api/eligibility", request);
