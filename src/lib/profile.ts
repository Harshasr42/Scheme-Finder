import { EMPTY_STUDENT, LEVELS_OF_STUDY, MINORITIES, STUDY_MODES, type StudentDetails } from "../../shared/studentOptions";
import { CATEGORIES, GENDERS, STATES } from "../../shared/constants";
import { INITIAL_PROFILE } from "../constants";
import type { UserProfile } from "../services/api";

const oneOf = <T extends string>(list: readonly T[], v: unknown): v is T =>
  typeof v === "string" && (list as readonly string[]).includes(v);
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
    (p.state === "" || oneOf(STATES, p.state)) &&
    (p.category === "" || oneOf(CATEGORIES, p.category)) &&
    numberOrNull(p.annualIncome, 1_000_000_000) &&
    typeof p.occupation === "string" &&
    p.occupation.length <= 100 &&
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

const nullOr = (v: unknown, ok: (v: unknown) => boolean) => v === null || ok(v);
const isNum = (min: number, max: number) => (v: unknown) => typeof v === "number" && Number.isFinite(v) && v >= min && v <= max;
const isStr = (v: unknown) => typeof v === "string" && v.length <= 60;
const isBool = (v: unknown) => typeof v === "boolean";

/** Validates stored student answers (untrusted). Anything off → no answers, never a guess. */
export function parseStoredStudent(raw: unknown): StudentDetails {
  if (!raw || typeof raw !== "object") return EMPTY_STUDENT;
  // Copy only known keys; keys missing from older saves count as not answered.
  const stored = raw as Record<string, unknown>;
  const s = Object.fromEntries(Object.keys(EMPTY_STUDENT).map((k) => [k, stored[k] ?? null])) as Record<string, unknown>;
  const valid =
    nullOr(s.level_of_study, (v) => oneOf(LEVELS_OF_STUDY, v)) &&
    nullOr(s.course, isStr) &&
    nullOr(s.year_of_study, (v) => isNum(1, 10)(v) && Number.isInteger(v)) &&
    nullOr(s.mode, (v) => oneOf(STUDY_MODES, v)) &&
    nullOr(s.state_of_study, (v) => oneOf(STATES, v)) &&
    nullOr(s.previous_marks_pct, isNum(0, 100)) &&
    nullOr(s.minority, (v) => v === "none" || oneOf(MINORITIES, v)) &&
    nullOr(s.disability_pct, isNum(0, 100)) &&
    nullOr(s.parent_occupation, isStr) &&
    nullOr(s.institution_type, isStr) &&
    [s.hosteller, s.other_scholarship, s.aadhaar_bank_linked].every((v) => nullOr(v, isBool));
  return valid ? (s as StudentDetails) : EMPTY_STUDENT;
}

/** Validates stored per-scheme confirmations: { [schemeId]: { [conditionId]: boolean } }. Bad entries are dropped. */
export function parseStoredConfirmations(raw: unknown): Record<string, Record<string, boolean>> {
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) return {};
  const out: Record<string, Record<string, boolean>> = {};
  for (const [schemeId, answers] of Object.entries(raw)) {
    if (!/^[a-z0-9-]{1,80}$/.test(schemeId) || !answers || typeof answers !== "object") continue;
    const kept = Object.entries(answers).filter(([id, v]) => /^[a-z0-9_]{1,80}$/.test(id) && typeof v === "boolean");
    if (kept.length) out[schemeId] = Object.fromEntries(kept) as Record<string, boolean>;
  }
  return out;
}
