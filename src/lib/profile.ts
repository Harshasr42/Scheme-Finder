import type { UserProfile } from "../services/api";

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
