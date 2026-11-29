import { describe, expect, it } from "vitest";
import { SchemeRecordSchema, unknownFields, type SchemeRecord } from "./schemeRecord";

// Test fixture only: invented values, never shipped as data.
export const fixture: SchemeRecord = {
  id: "test-post-matric",
  name: "Test Post-Matric Scholarship",
  level: "central",
  state: null,
  ministry_or_department: "Test Ministry",
  portal: "NSP",
  official_url: "https://example.gov.in/scheme",
  guideline_url: null,
  source_url: "https://example.gov.in/guidelines.pdf",
  academic_year: "2026-27",
  fresh_or_renewal: "both",
  application_open: null,
  application_deadline: null,
  deadline_verified_on: null,
  last_verified: "2026-11-29",
  review_status: "approved",
  requires_nsp_otr: true,
  rules: {
    level_of_study: { mandatory: true, source_quote: "Students studying in Class 11 and above.", any_of: ["class_11_12", "ug"] },
    family_income_max: { mandatory: true, source_quote: "Family income not exceeding Rs. 2.5 lakh.", amount_inr: 250000, inclusive: true },
  },
  benefits: ["Tuition fee reimbursement."],
  documents: ["Income certificate"],
  how_to_apply: ["Apply on the portal."],
  grievance_url: null,
  keywords: ["post matric"],
};

const parse = (overrides: Record<string, unknown>) => SchemeRecordSchema.safeParse({ ...fixture, ...overrides });
const errorPaths = (overrides: Record<string, unknown>) => {
  const r = parse(overrides);
  return r.success ? [] : r.error.issues.map((i) => i.path.join("."));
};

describe("SchemeRecordSchema", () => {
  it("accepts a complete record", () => {
    expect(parse({}).success).toBe(true);
  });

  it("can't ship without source_url or last_verified", () => {
    const { source_url, last_verified, ...rest } = fixture;
    const r = SchemeRecordSchema.safeParse(rest);
    expect(r.success).toBe(false);
    expect(r.error!.issues.map((i) => i.path[0])).toEqual(expect.arrayContaining(["source_url", "last_verified"]));
  });

  it("rejects ids with dots or capitals", () => {
    expect(errorPaths({ id: "nsp.post-matric" })).toContain("id");
    expect(errorPaths({ id: "Post-Matric" })).toContain("id");
  });

  it("only allows https links", () => {
    expect(errorPaths({ source_url: "http://example.gov.in" })).toContain("source_url");
    expect(errorPaths({ official_url: "javascript:alert(1)" })).toContain("official_url");
  });

  it("rejects impossible dates and typo'd keys", () => {
    expect(errorPaths({ last_verified: "2026-02-30" })).toContain("last_verified");
    expect(parse({ deadline: "2026-12-31" }).success).toBe(false);
  });

  it("ties state to level", () => {
    expect(errorPaths({ level: "state", state: null })).toContain("state");
    expect(errorPaths({ state: "Karnataka" })).toContain("state");
    expect(parse({ level: "state", state: "Karnataka", portal: "SSP Karnataka" }).success).toBe(true);
  });

  it("needs a deadline before it can be marked verified", () => {
    expect(errorPaths({ deadline_verified_on: "2026-11-29" })).toContain("deadline_verified_on");
  });

  it("rejects rule values outside the option lists", () => {
    expect(parse({ rules: { level_of_study: { mandatory: true, source_quote: "x", any_of: ["college"] } } }).success).toBe(false);
    expect(parse({ rules: { course: { mandatory: true, source_quote: "x", any_of: ["engineering"] } } }).success).toBe(false);
  });

  it("requires a source quote on every rule", () => {
    expect(parse({ rules: { min_marks: { mandatory: true, source_quote: "", percent: 50 } } }).success).toBe(false);
  });
});

describe("unknownFields", () => {
  it("lists null and empty fields", () => {
    expect(unknownFields(fixture)).toEqual(["guideline_url", "application_open", "application_deadline", "deadline_verified_on", "grievance_url"]);
  });
});
