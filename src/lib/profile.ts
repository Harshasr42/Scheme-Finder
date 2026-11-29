import { CATEGORIES, GENDERS, STATES } from "../../shared/constants";
import { INITIAL_PROFILE } from "../constants";
import type { UserProfile } from "../services/api";

const oneOf = <T extends string>(list: readonly T[], v: unknown): v is T => typeof v === "string" && (list as readonly string[]).includes(v);
const numberOrNull = (v: unknown, max: number) => v === null || (typeof v === "number" && Number.isFinite(v) && v >= 0 && v <= max);

/**
 * Validates a profile read from storage (untrusted: old versions, manual edits). Mirrors shared UserProfileSchema
 * without bundling zod into the client. Returns the empty profile if anything is off.
 */
export function parseStoredProfile(raw: unknown): UserProfile {
  if (!raw || typeof raw !== "object") return INITIAL_PROFILE;
  const p = raw as Record<string, unknown>;
  const valid =
    numberOrNull(p.age, 120) &&
    (p.gender === "" || oneOf(GENDERS, p.gender)) &&
    oneOf(STATES, p.state) &&
    oneOf(CATEGORIES, p.category) &&
    numberOrNull(p.annualIncome, 1_000_000_000) &&
    typeof p.occupation === "string" && p.occupation.length <= 100 &&
    [p.isStudent, p.isFarmer, p.isPWD, p.isBPL].every((b) => typeof b === "boolean");
  if (!valid) return INITIAL_PROFILE;
  // Copy only known keys, so stray stored fields never reach the API.
  const stored = p as UserProfile;
  return {
    age: stored.age,
    gender: stored.gender,
    state: stored.state,
    category: stored.category,
    annualIncome: stored.annualIncome,
    occupation: stored.occupation,
    isStudent: stored.isStudent,
    isFarmer: stored.isFarmer,
    isPWD: stored.isPWD,
    isBPL: stored.isBPL,
  };
}

/**
 * Percentage (0–100) of profile questions the user has answered.
 * Yes/no flags always have an answer, so they don't count. `null` means "not answered yet";
 * an income of 0 is a valid answer.
 */
export function profileCompleteness(profile: UserProfile): number {
  const answered = [
    profile.age !== null && profile.age > 0,
    profile.gender !== "",
    Boolean(profile.state),
    Boolean(profile.category),
    profile.annualIncome !== null,
    profile.occupation.trim() !== "",
  ];
  return Math.round((answered.filter(Boolean).length / answered.length) * 100);
}

/** Empty input → null (unanswered) instead of NaN. */
export function parseNumberInput(value: string): number | null {
  if (value.trim() === "") return null;
  const n = Number(value);
  return Number.isFinite(n) ? n : null;
}
