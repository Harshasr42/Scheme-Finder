import type { MatchProfile } from "./match.js";
import type { UserProfile } from "./schemas.js";
import type { StudentDetails } from "./studentOptions.js";

export const NOT_PROVIDED = "not provided";

const yesNo = (value: boolean) => (value ? "Yes" : "No");
const orNotProvided = (value: string) => value.trim() || NOT_PROVIDED;

/** Labels of profile fields the user hasn't answered, e.g. ["Age", "Annual family income"]. */
export function missingProfileFields(profile: UserProfile): string[] {
  return describeProfile(profile)
    .filter(([, value]) => value === NOT_PROVIDED)
    .map(([label]) => label);
}

/**
 * Human-readable profile used both in the model prompt and in the UI, so they always agree.
 * Unanswered fields read "not provided" rather than 0 or blank. A typed income of 0 is a real answer (₹0).
 */
export function describeProfile(profile: UserProfile): Array<[label: string, value: string]> {
  // "Occupation: Student" already says it; don't repeat it as "Student: Yes".
  const studentSaidInOccupation = profile.isStudent && profile.occupation.trim().toLowerCase() === "student";
  const rows: Array<[label: string, value: string]> = [
    ["Age", profile.age ? String(profile.age) : NOT_PROVIDED],
    ["Gender", orNotProvided(profile.gender)],
    ["State", orNotProvided(profile.state)],
    ["Category", orNotProvided(profile.category)],
    ["Annual family income", profile.annualIncome === null ? NOT_PROVIDED : `₹${profile.annualIncome.toLocaleString("en-IN")}`],
    ["Occupation", orNotProvided(profile.occupation)],
    ["Student", yesNo(profile.isStudent)],
    ["Farmer", yesNo(profile.isFarmer)],
    ["Person with disability", yesNo(profile.isPWD)],
    ["BPL card holder", yesNo(profile.isBPL)],
  ];
  return studentSaidInOccupation ? rows.filter(([label]) => label !== "Student") : rows;
}

/**
 * What the matcher sees. Only real answers pass through: "" and "Prefer not to say" become null,
 * so a rule that needs them gives needs_details rather than a guess.
 */
export function toMatchProfile(profile: UserProfile, student: StudentDetails): MatchProfile {
  return {
    level_of_study: student.level_of_study,
    course: student.course,
    mode: student.mode,
    state_of_domicile: profile.state || null,
    state_of_study: student.state_of_study,
    previous_marks_pct: student.previous_marks_pct,
    category: profile.category || null,
    minority: student.minority,
    gender: profile.gender && profile.gender !== "Prefer not to say" ? profile.gender : null,
    disability_pct: student.disability_pct,
    family_income: profile.annualIncome,
    parent_occupation: student.parent_occupation,
    institution_type: student.institution_type,
    other_scholarship: student.other_scholarship,
  };
}
