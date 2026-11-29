import { z } from "zod";
import { CATEGORIES, GENDERS, LANGUAGES, STATES } from "./constants.js";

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

export type UserProfile = z.infer<typeof UserProfileSchema>;
export type Scheme = z.infer<typeof SchemeSchema>;
export type EligibilityResult = z.infer<typeof EligibilityResultSchema>;
export type Verdict = (typeof VERDICTS)[number];
/** `grounded: false` means Google Search was unavailable and results come from the model's own knowledge. */
export type SearchResult = { schemes: Scheme[]; grounded: boolean };
export type SearchRequest = z.infer<typeof SearchRequestSchema>;
export type EligibilityRequest = z.input<typeof EligibilityRequestSchema>;

export type ApiErrorCode = "BAD_REQUEST" | "RATE_LIMITED" | "UPSTREAM_ERROR" | "CONFIG_ERROR" | "NETWORK_ERROR";

export type ApiResult<T> =
  | { ok: true; data: T }
  | { ok: false; error: { code: ApiErrorCode; message: string } };
