import type {
  ApiResult,
  EligibilityRequest,
  EligibilityResult,
  ExplainRequest,
  ExplainResult,
  SearchRequest,
  SearchResult,
} from "../../shared/schemas";
import { readJson, writeJson } from "../lib/storage";

export type { EligibilityResult, Scheme, SearchResult, UserProfile, Verdict } from "../../shared/schemas";

// Per-tab cache so revisiting a scheme or repeating a search is instant and costs no API call.
const readCache = <T>(key: string) => readJson("session", "api:" + key) as T | undefined;
const writeCache = (key: string, value: unknown) => writeJson("session", "api:" + key, value);

// Identical requests already on the way share one network call (double clicks, React StrictMode dev effects).
const inFlight = new Map<string, Promise<ApiResult<unknown>>>();

function postJson<T>(path: string, body: unknown): Promise<ApiResult<T>> {
  const cacheKey = `${path}:${JSON.stringify(body)}`;
  const hit = readCache<T>(cacheKey);
  if (hit !== undefined) return Promise.resolve({ ok: true, data: hit });

  const pending = inFlight.get(cacheKey);
  if (pending) return pending as Promise<ApiResult<T>>;
  const request = send<T>(path, body, cacheKey).finally(() => inFlight.delete(cacheKey));
  inFlight.set(cacheKey, request);
  return request;
}

async function send<T>(path: string, body: unknown, cacheKey: string): Promise<ApiResult<T>> {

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

export const explainScheme = (request: ExplainRequest) => postJson<ExplainResult>("/api/explain", request);
