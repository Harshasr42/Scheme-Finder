import { describe, expect, it } from "vitest";
import { describeProfile, missingProfileFields, NOT_PROVIDED } from "./profile";
import type { UserProfile } from "./schemas";

const complete: UserProfile = {
  age: 19, gender: "Female", state: "Karnataka", category: "SC", annualIncome: 120000,
  occupation: "Student", isStudent: true, isFarmer: false, isPWD: false, isBPL: false,
};
const value = (p: UserProfile, label: string) => describeProfile(p).find(([l]) => l === label)?.[1];

describe("describeProfile", () => {
  it("treats income 0 as an answer, and null as not provided", () => {
    expect(value({ ...complete, annualIncome: 0 }, "Annual family income")).toBe("₹0");
    expect(value({ ...complete, annualIncome: null }, "Annual family income")).toBe(NOT_PROVIDED);
  });

  it("lists Student once when the occupation already says it", () => {
    const labels = describeProfile(complete).map(([l]) => l);
    expect(labels).toContain("Occupation");
    expect(labels).not.toContain("Student");
    expect(value({ ...complete, occupation: "Shop assistant" }, "Student")).toBe("Yes");
  });
});

describe("missingProfileFields", () => {
  it("names only unanswered fields", () => {
    expect(missingProfileFields(complete)).toEqual([]);
    expect(missingProfileFields({ ...complete, age: null, occupation: " " })).toEqual(["Age", "Occupation"]);
    expect(missingProfileFields({ ...complete, state: "", category: "" })).toEqual(["State", "Category"]);
  });
});
