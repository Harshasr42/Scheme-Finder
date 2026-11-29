import { z } from "zod";
import { CATEGORIES, GENDERS, LANGUAGES, STATES } from "./constants.js";
import { LEVELS_OF_STUDY, MINORITIES, STUDY_MODES } from "./studentOptions.js";

// Request/response contracts for /api/*. The client imports these as types only.

const text = (max: number) => z.string().trim().max(max);

export const UserProfileSchema = z.object({
  age: z.number().int().min(0).max(120).nullable(),
  gender: z.union([z.enum(GENDERS), z.literal("")]),
  // "" = not answered yet. Never pre-filled: a default would read as a real answer.
  state: z.union([z.enum(STATES), z.literal("")]),
  category: z.union([z.enum(CATEGORIES), z.literal("")]),
  annualIncome: z.number().min(0).max(1_000_000_000).nullable(),
  occupation: text(100),
  isStudent: z.boolean(),
  isFarmer: z.boolean(),
  isPWD: z.boolean(),
  isBPL: z.boolean(),
});

export const SchemeSchema = z.object({
  id: text(200),
  name: text(300).min(1),
  ministry: text(300),
  level: z.enum(["Central", "State"]),
  category: text(100),
  description: text(2000),
  benefits: text(2000),
  eligibilityCriteria: z.array(text(500)).max(30),
  officialLink: text(2048),
});

export const VERDICTS = ["likely_eligible", "needs_details", "likely_not_eligible"] as const;

export const EligibilityResultSchema = z.object({
  verdict: z.enum(VERDICTS),
  reasoning: z.string(),
  simplifiedExplanation: z.string(),
  missingRequirements: z.array(z.string()),
  documentChecklist: z.array(z.string()),
});

export const SearchRequestSchema = z.object({
  query: text(200),
  profile: UserProfileSchema.optional(),
});

export const EligibilityRequestSchema = z.object({
  profile: UserProfileSchema,
  scheme: SchemeSchema,
  language: z.enum(LANGUAGES).default("English"),
});

/** The matcher's input (shared/match.ts MatchProfile). Sent only to /api/explain, which never stores it. */
const short = z.string().max(60).nullable();
export const MatchProfileSchema = z
  .object({
    level_of_study: z.enum(LEVELS_OF_STUDY).nullable(),
    course: short,
    mode: z.enum(STUDY_MODES).nullable(),
    state_of_domicile: z.enum(STATES).nullable(),
    state_of_study: z.enum(STATES).nullable(),
    previous_marks_pct: z.number().min(0).max(100).nullable(),
    category: z.enum(CATEGORIES).nullable(),
    minority: z.union([z.enum(MINORITIES), z.literal("none")]).nullable(),
    gender: z.enum(GENDERS).nullable(),
    disability_pct: z.number().min(0).max(100).nullable(),
    family_income: z.number().min(0).max(1_000_000_000).nullable(),
    parent_occupation: short,
    institution_type: short,
    other_scholarship: z.boolean().nullable(),
  })
  .strict();

export const ExplainRequestSchema = z.object({
  schemeId: z.string().regex(/^[a-z0-9-]{1,80}$/),
  language: z.enum(LANGUAGES).default("English"),
  profile: MatchProfileSchema,
  confirmations: z.record(z.string().regex(/^[a-z0-9_]{1,80}$/), z.boolean()).default({}),
});

/** AI text for a verified record. Facts come from the record; this only re-words or translates them. */
export const AiTextSchema = z.object({
  summary: z.string().max(3000),
  reasons: z.array(z.string().max(1000)).max(40),
  benefits: z.array(z.string().max(2000)).max(40),
  documents: z.array(z.string().max(1000)).max(60),
  how_to_apply: z.array(z.string().max(2000)).max(40),
});

export type UserProfile = z.infer<typeof UserProfileSchema>;
export type Scheme = z.infer<typeof SchemeSchema>;
export type EligibilityResult = z.infer<typeof EligibilityResultSchema>;
export type Verdict = (typeof VERDICTS)[number];
/** `grounded: false` means Google Search was unavailable and results come from the model's own knowledge. */
export type SearchResult = { schemes: Scheme[]; grounded: boolean };
export type SearchRequest = z.infer<typeof SearchRequestSchema>;
export type EligibilityRequest = z.input<typeof EligibilityRequestSchema>;
export type ExplainRequest = z.input<typeof ExplainRequestSchema>;
export type AiText = z.infer<typeof AiTextSchema>;
/** verdict always comes from code. ai is null when the AI text was missing or failed the fact check. */
export type ExplainResult = { verdict: Verdict; language: string; ai: AiText | null; aiRejected: boolean };

export type ApiErrorCode = "BAD_REQUEST" | "NOT_FOUND" | "RATE_LIMITED" | "UPSTREAM_ERROR" | "CONFIG_ERROR" | "NETWORK_ERROR";

export type ApiResult<T> =
  | { ok: true; data: T }
  | { ok: false; error: { code: ApiErrorCode; message: string } };
