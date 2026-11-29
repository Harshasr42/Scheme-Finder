import { describe, expect, it } from "vitest";
import { deadlineStatus, EMPTY_MATCH_PROFILE, matchScheme, todayInIndia, type MatchProfile } from "./match";
import type { SchemeRules } from "./schemeRecord";

// Invented test rules, not real scheme facts.
const q = "Test source sentence.";
const rules: SchemeRules = {
  level_of_study: { mandatory: true, source_quote: q, any_of: ["class_11_12", "ug", "pg"] },
  category: { mandatory: true, source_quote: q, any_of: ["SC", "ST"] },
  family_income_max: { mandatory: true, source_quote: q, amount_inr: 250000, inclusive: true },
};
const record = { rules };
const eligible: MatchProfile = { ...EMPTY_MATCH_PROFILE, level_of_study: "ug", category: "SC", family_income: 100000 };
const verdict = (p: Partial<MatchProfile>, r: SchemeRules = rules, c = {}) =>
  matchScheme({ rules: r }, { ...EMPTY_MATCH_PROFILE, ...p }, c).verdict;

describe("matchScheme verdict", () => {
  it("is likely_eligible when every mandatory rule is met", () => {
    expect(verdict(eligible)).toBe("likely_eligible");
  });

  it("treats income 0 as a real answer", () => {
    expect(verdict({ ...eligible, family_income: 0 })).toBe("likely_eligible");
  });

  it("gives needs_details when a mandatory field is not provided", () => {
    const result = matchScheme(record, { ...eligible, family_income: null });
    expect(result.verdict).toBe("needs_details");
    expect(result.missingFields).toEqual(["family_income"]);
  });

  it("gives needs_details for an empty profile, listing every missing field", () => {
    const result = matchScheme(record, EMPTY_MATCH_PROFILE);
    expect(result.verdict).toBe("needs_details");
    expect(result.missingFields).toEqual(["level_of_study", "category", "family_income"]);
  });

  it("gives likely_not_eligible when a provided value fails a mandatory rule, even with other fields blank", () => {
    expect(verdict({ ...eligible, category: "General" })).toBe("likely_not_eligible");
    expect(verdict({ category: "General" })).toBe("likely_not_eligible");
  });

  it("respects inclusive and exclusive income limits", () => {
    expect(verdict({ ...eligible, family_income: 250000 })).toBe("likely_eligible");
    expect(verdict({ ...eligible, family_income: 250001 })).toBe("likely_not_eligible");
    const exclusive: SchemeRules = { ...rules, family_income_max: { ...rules.family_income_max!, inclusive: false } };
    expect(verdict({ ...eligible, family_income: 250000 }, exclusive)).toBe("likely_not_eligible");
    expect(verdict({ ...eligible, family_income: 249999 }, exclusive)).toBe("likely_eligible");
  });

  it("ignores optional rules for the verdict but still reports them", () => {
    const withOptional: SchemeRules = { ...rules, gender: { mandatory: false, source_quote: q, any_of: ["Female"] } };
    const result = matchScheme({ rules: withOptional }, { ...eligible, gender: "Male" });
    expect(result.verdict).toBe("likely_eligible");
    expect(result.reasons.find((r) => r.rule === "gender")).toMatchObject({ status: "not_met", mandatory: false });
    expect(matchScheme({ rules: withOptional }, eligible).missingFields).toEqual([]);
  });

  it("checks minimum marks and disability thresholds, with 0% disability as an answer", () => {
    const r: SchemeRules = {
      min_marks: { mandatory: true, source_quote: q, percent: 50 },
      disability_pct: { mandatory: true, source_quote: q, min: 40 },
    };
    expect(verdict({ previous_marks_pct: 50, disability_pct: 40 }, r)).toBe("likely_eligible");
    expect(verdict({ previous_marks_pct: 49.9, disability_pct: 40 }, r)).toBe("likely_not_eligible");
    expect(verdict({ previous_marks_pct: 60, disability_pct: 0 }, r)).toBe("likely_not_eligible");
    expect(verdict({ previous_marks_pct: 60 }, r)).toBe("needs_details");
  });

  it("handles the other-scholarship rule", () => {
    const r: SchemeRules = { other_scholarship_allowed: { mandatory: true, source_quote: q, allowed: false } };
    expect(verdict({ other_scholarship: false }, r)).toBe("likely_eligible");
    expect(verdict({ other_scholarship: true }, r)).toBe("likely_not_eligible");
    expect(verdict({}, r)).toBe("needs_details");
    const allowed: SchemeRules = { other_scholarship_allowed: { mandatory: true, source_quote: q, allowed: true } };
    expect(verdict({}, allowed)).toBe("likely_eligible");
  });

  it("needs the student to confirm mandatory conditions code can't check", () => {
    const r: SchemeRules = {
      other_conditions: [{ id: "recognised_institution", mandatory: true, source_quote: q, text: "Your institution is recognised." }],
    };
    expect(verdict({}, r)).toBe("needs_details");
    expect(verdict({}, r, { recognised_institution: true })).toBe("likely_eligible");
    expect(verdict({}, r, { recognised_institution: false })).toBe("likely_not_eligible");
  });

  it("is likely_eligible for a record with no rules", () => {
    expect(verdict({}, {})).toBe("likely_eligible");
  });
});

describe("matchScheme reasons", () => {
  it("explains each rule with the record's values and quotes the source", () => {
    const result = matchScheme(record, { ...eligible, family_income: 0 });
    const income = result.reasons.find((r) => r.rule === "family_income_max")!;
    expect(income.text).toBe("Annual family income up to ₹2,50,000. Yours: ₹0.");
    expect(income.source_quote).toBe(q);
    expect(result.reasons.find((r) => r.rule === "level_of_study")!.text).toContain("Undergraduate (UG)");
  });

  it("says when an answer is missing", () => {
    const result = matchScheme(record, EMPTY_MATCH_PROFILE);
    expect(result.reasons.every((r) => r.text.endsWith("Not answered yet."))).toBe(true);
  });
});

describe("deadlineStatus", () => {
  const verified = { application_open: "2026-07-01", application_deadline: "2026-10-31", deadline_verified_on: "2026-07-02" };

  it("is unverified unless the deadline was checked on the portal", () => {
    expect(deadlineStatus({ ...verified, deadline_verified_on: null }, "2026-08-01")).toBe("unverified");
    expect(deadlineStatus({ application_open: null, application_deadline: null, deadline_verified_on: null }, "2026-08-01")).toBe(
      "unverified",
    );
  });

  it("is open from the opening date through the deadline day", () => {
    expect(deadlineStatus(verified, "2026-07-01")).toBe("open");
    expect(deadlineStatus(verified, "2026-10-31")).toBe("open");
  });

  it("is closed after the deadline and not_open_yet before opening", () => {
    expect(deadlineStatus(verified, "2026-11-01")).toBe("closed");
    expect(deadlineStatus(verified, "2026-06-30")).toBe("not_open_yet");
  });

  it("uses India's date", () => {
    expect(todayInIndia(new Date("2026-11-28T20:00:00Z"))).toBe("2026-11-29");
  });
});
