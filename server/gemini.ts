import { GoogleGenAI, Type } from "@google/genai";
import {
  EligibilityResultSchema,
  VERDICTS,
  SchemeSchema,
  type EligibilityResult,
  type Scheme,
  type SearchResult,
  type UserProfile,
} from "../shared/schemas.js";
import { missingProfileFields } from "../shared/profile.js";
import { buildEligibilityPrompt, buildSearchPrompt } from "./prompts.js";
import { extractJson, officialGovUrl, sanitizeUrl, schemeId } from "./sanitize.js";

export class ConfigError extends Error {}

const DEFAULT_MODEL = "gemini-3-flash-preview";
// Fail before the function's maxDuration (60s, vercel.json) so the user gets a clean error.
const REQUEST_TIMEOUT_MS = 50_000;

let client: GoogleGenAI | undefined;

function getClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) throw new ConfigError("GEMINI_API_KEY is not set");
  client ??= new GoogleGenAI({ apiKey, httpOptions: { timeout: REQUEST_TIMEOUT_MS } });
  return client;
}

const model = () => process.env.GEMINI_MODEL || DEFAULT_MODEL;

const stringArray = { type: Type.ARRAY, items: { type: Type.STRING } };

const SEARCH_SCHEMA = {
  type: Type.ARRAY,
  items: {
    type: Type.OBJECT,
    properties: {
      name: { type: Type.STRING },
      ministry: { type: Type.STRING },
      level: { type: Type.STRING, enum: ["Central", "State"] },
      category: { type: Type.STRING },
      description: { type: Type.STRING },
      benefits: { type: Type.STRING },
      eligibilityCriteria: stringArray,
      officialLink: { type: Type.STRING },
    },
    required: ["name", "ministry", "level", "category", "description", "benefits", "eligibilityCriteria", "officialLink"],
  },
};

/** GEMINI_GROUNDING=off disables Google Search grounding (default: on). */
const groundingEnabled = () => process.env.GEMINI_GROUNDING?.trim().toLowerCase() !== "off";

/** Quota (429) or a grounding/search-tool rejection: worth one retry without grounding. */
export function isGroundingError(error: unknown): boolean {
  const status = (error as { status?: unknown })?.status;
  if (status === 429) return true;
  const message = error instanceof Error ? error.message : String(error);
  return status === 400 && /ground|google_?search/i.test(message);
}

async function runSearch(query: string, profile: UserProfile | undefined, grounded: boolean): Promise<SearchResult> {
  const response = await getClient().models.generateContent({
    model: model(),
    contents: buildSearchPrompt(query, profile, grounded),
    config: {
      ...(grounded ? { tools: [{ googleSearch: {} }] } : {}),
      responseMimeType: "application/json",
      responseSchema: SEARCH_SCHEMA,
    },
  });

  const raw = extractJson(response.text ?? "[]");
  if (!Array.isArray(raw)) throw new Error("Expected a JSON array of schemes");
  // Without grounding, links are model guesses: keep only government domains.
  return { schemes: normalizeSchemes(raw, { govLinksOnly: !grounded }), grounded };
}

export async function searchSchemes(query: string, profile?: UserProfile): Promise<SearchResult> {
  if (!groundingEnabled()) return runSearch(query, profile, false);
  try {
    return await runSearch(query, profile, true);
  } catch (error) {
    if (!isGroundingError(error)) throw error;
    const status = (error as { status?: unknown })?.status ?? "n/a";
    console.warn(`[api:search] grounded call failed (status=${status}); retrying once without grounding`);
    return runSearch(query, profile, false);
  }
}

/** Validates model output item by item; drops malformed entries instead of failing the whole search. */
export function normalizeSchemes(raw: unknown[], options: { govLinksOnly?: boolean } = {}): Scheme[] {
  const seen = new Set<string>();
  const schemes: Scheme[] = [];
  for (const item of raw) {
    if (!item || typeof item !== "object") continue;
    const s = item as Record<string, unknown>;
    const name = String(s.name ?? "");
    const level = s.level === "State" ? "State" : "Central";
    const parsed = SchemeSchema.safeParse({
      id: schemeId(name, level),
      name,
      ministry: String(s.ministry ?? ""),
      level,
      category: String(s.category ?? ""),
      description: String(s.description ?? ""),
      benefits: String(s.benefits ?? ""),
      eligibilityCriteria: Array.isArray(s.eligibilityCriteria) ? s.eligibilityCriteria.map(String).slice(0, 30) : [],
      officialLink: options.govLinksOnly ? officialGovUrl(s.officialLink) : sanitizeUrl(s.officialLink),
    });
    if (parsed.success && !seen.has(parsed.data.id)) {
      seen.add(parsed.data.id);
      schemes.push(parsed.data);
    }
  }
  return schemes;
}

export async function analyzeEligibility(profile: UserProfile, scheme: Scheme, language: string): Promise<EligibilityResult> {
  const response = await getClient().models.generateContent({
    model: model(),
    contents: buildEligibilityPrompt(profile, scheme, language),
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          verdict: { type: Type.STRING, enum: [...VERDICTS] },
          reasoning: { type: Type.STRING },
          simplifiedExplanation: { type: Type.STRING },
          missingRequirements: stringArray,
          documentChecklist: stringArray,
        },
        required: ["verdict", "reasoning", "simplifiedExplanation", "missingRequirements", "documentChecklist"],
      },
    },
  });

  // Throws if the model returned something malformed: surfaced as an error, never as a verdict.
  return enforceVerdict(EligibilityResultSchema.parse(extractJson(response.text ?? "")), profile);
}

/** Rule: if any profile field is "not provided", the verdict may never be likely_not_eligible. */
export function enforceVerdict(result: EligibilityResult, profile: UserProfile): EligibilityResult {
  if (result.verdict === "likely_not_eligible" && missingProfileFields(profile).length > 0) {
    return { ...result, verdict: "needs_details" };
  }
  return result;
}
