import type { UserProfile } from "./schemas.js";

export const NOT_PROVIDED = "not provided";

const yesNo = (value: boolean) => (value ? "Yes" : "No");
const orNotProvided = (value: string) => value.trim() || NOT_PROVIDED;

/**
 * Human-readable profile used both in the model prompt and in the UI, so they always agree.
 * Unanswered fields read "not provided" rather than 0 or blank. A typed income of 0 is a real answer (₹0).
 */
export function describeProfile(profile: UserProfile): Array<[label: string, value: string]> {
  return [
    ["Age", profile.age ? String(profile.age) : NOT_PROVIDED],
    ["Gender", orNotProvided(profile.gender)],
    ["State", orNotProvided(profile.state)],
    ["Category", orNotProvided(profile.category)],
    ["Annual income", profile.annualIncome === null ? NOT_PROVIDED : `₹${profile.annualIncome.toLocaleString("en-IN")}`],
    ["Occupation", orNotProvided(profile.occupation)],
    ["Student", yesNo(profile.isStudent)],
    ["Farmer", yesNo(profile.isFarmer)],
    ["Person with disability", yesNo(profile.isPWD)],
    ["BPL card holder", yesNo(profile.isBPL)],
  ];
}
