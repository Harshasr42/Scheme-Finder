import { describe, expect, it } from "vitest";
import type { EligibilityResult, UserProfile } from "../shared/schemas";
import { enforceVerdict } from "./gemini";

const profile: UserProfile = {
  age: 19,
  gender: "Female",
  state: "Karnataka",
  category: "SC",
  annualIncome: 0,
  occupation: "Student",
  isStudent: true,
  isFarmer: false,
  isPWD: false,
  isBPL: false,
};
const result = (verdict: EligibilityResult["verdict"], missingRequirements: string[] = []): EligibilityResult => ({
  verdict,
  reasoning: "",
  simplifiedExplanation: "",
  missingRequirements,
  documentChecklist: [],
});

describe("enforceVerdict (unverified AI results)", () => {
  it("keeps a verdict when the profile is complete and nothing is left to verify", () => {
    expect(enforceVerdict(result("likely_eligible"), profile).verdict).toBe("likely_eligible");
    expect(enforceVerdict(result("likely_not_eligible", ["Income too high"]), profile).verdict).toBe("likely_not_eligible");
  });

  it("downgrades likely_eligible when items are left to verify", () => {
    expect(enforceVerdict(result("likely_eligible", ["Land records"]), profile).verdict).toBe("needs_details");
  });

  it("downgrades any verdict when a profile field is not provided", () => {
    const blank = { ...profile, annualIncome: null };
    expect(enforceVerdict(result("likely_eligible"), blank).verdict).toBe("needs_details");
    expect(enforceVerdict(result("likely_not_eligible"), blank).verdict).toBe("needs_details");
  });
});
