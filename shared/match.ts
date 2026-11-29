// Deterministic eligibility for verified records. Pure and zod-free, so it runs in the browser and the API.
// Code decides the verdict; the AI never does.
import type { CATEGORIES, GENDERS, STATES } from "./constants.js";
import type { SchemeRecord, SchemeRules } from "./schemeRecord.js";
import { LEVEL_LABELS, MODE_LABELS, type LevelOfStudy, type Minority, type StudyMode } from "./studentOptions.js";
import type { Verdict } from "./schemas.js";

/** What the matcher knows about the student. null = not answered (never a default). Income 0 is an answer. */
export type MatchProfile = {
  level_of_study: LevelOfStudy | null;
  course: string | null;
  mode: StudyMode | null;
  state_of_domicile: (typeof STATES)[number] | null;
  state_of_study: (typeof STATES)[number] | null;
  previous_marks_pct: number | null;
  category: (typeof CATEGORIES)[number] | null;
  /** "none" = answered, not from a minority community. */
  minority: Minority | "none" | null;
  gender: (typeof GENDERS)[number] | null;
  /** 0 = answered, no disability. */
  disability_pct: number | null;
  family_income: number | null;
  parent_occupation: string | null;
  institution_type: string | null;
  other_scholarship: boolean | null;
};

export type ProfileField = keyof MatchProfile;

/** Answers to a scheme's other_conditions, keyed by condition id. */
export type Confirmations = Record<string, boolean>;

export type RuleStatus = "met" | "not_met" | "missing" | "unconfirmed";

export type Reason = {
  rule: string;
  status: RuleStatus;
  mandatory: boolean;
  /** Plain-English line built from the record's values, e.g. "Family income up to ₹2,50,000. Yours: ₹0." */
  text: string;
  source_quote: string;
  /** The profile field this rule needs, when it's missing. */
  field?: ProfileField;
};

export type MatchResult = { verdict: Verdict; reasons: Reason[]; missingFields: ProfileField[] };

export const EMPTY_MATCH_PROFILE: MatchProfile = {
  level_of_study: null,
  course: null,
  mode: null,
  state_of_domicile: null,
  state_of_study: null,
  previous_marks_pct: null,
  category: null,
  minority: null,
  gender: null,
  disability_pct: null,
  family_income: null,
  parent_occupation: null,
  institution_type: null,
  other_scholarship: null,
};

const inr = (n: number) => `₹${n.toLocaleString("en-IN")}`;
const list = (items: readonly string[]) => items.join(", ");
const yours = (v: unknown) => (v === null ? "Not answered yet." : `Yours: ${v}.`);

type ListRule =
  | "level_of_study"
  | "course"
  | "mode"
  | "state_of_domicile"
  | "state_of_study"
  | "category"
  | "minority"
  | "gender"
  | "parent_occupation"
  | "institution_type";

// Rule key → the profile field it reads, and how to describe it.
const LIST_RULES: Record<ListRule, { field: ProfileField; label: string; show?: (v: string) => string }> = {
  level_of_study: { field: "level_of_study", label: "Level of study", show: (v) => LEVEL_LABELS[v as LevelOfStudy] ?? v },
  course: { field: "course", label: "Course" },
  mode: { field: "mode", label: "Mode of study", show: (v) => MODE_LABELS[v as StudyMode] ?? v },
  state_of_domicile: { field: "state_of_domicile", label: "State of domicile" },
  state_of_study: { field: "state_of_study", label: "State of study" },
  category: { field: "category", label: "Category" },
  minority: { field: "minority", label: "Minority community" },
  gender: { field: "gender", label: "Gender" },
  parent_occupation: { field: "parent_occupation", label: "Parent's occupation" },
  institution_type: { field: "institution_type", label: "Institution type" },
};

function statusOf(value: unknown, passes: () => boolean): RuleStatus {
  if (value === null || value === undefined) return "missing";
  return passes() ? "met" : "not_met";
}

export function evaluateRules(rules: SchemeRules, p: MatchProfile, confirmations: Confirmations = {}): Reason[] {
  const reasons: Reason[] = [];
  const add = (rule: string, r: { mandatory: boolean; source_quote: string }, status: RuleStatus, text: string, field?: ProfileField) =>
    reasons.push({
      rule,
      status,
      mandatory: r.mandatory,
      text,
      source_quote: r.source_quote,
      ...(status === "missing" && field ? { field } : {}),
    });

  for (const key of Object.keys(LIST_RULES) as ListRule[]) {
    const r = rules[key];
    if (!r) continue;
    const { field, label, show = (v: string) => v } = LIST_RULES[key];
    const value = p[field] as string | null;
    const allowed = r.any_of as readonly string[];
    add(
      key,
      r,
      statusOf(value, () => allowed.includes(value!)),
      `${label}: ${list(allowed.map(show))}. ${yours(value === null ? null : show(value))}`,
      field,
    );
  }

  if (rules.min_marks) {
    const r = rules.min_marks;
    const v = p.previous_marks_pct;
    add(
      "min_marks",
      r,
      statusOf(v, () => v! >= r.percent),
      `At least ${r.percent}% in your previous exam. ${yours(v === null ? null : `${v}%`)}`,
      "previous_marks_pct",
    );
  }

  if (rules.disability_pct) {
    const r = rules.disability_pct;
    const v = p.disability_pct;
    add(
      "disability_pct",
      r,
      statusOf(v, () => v! >= r.min),
      `Disability of at least ${r.min}%. ${yours(v === null ? null : `${v}%`)}`,
      "disability_pct",
    );
  }

  if (rules.family_income_max) {
    const r = rules.family_income_max;
    const v = p.family_income;
    const limit = r.inclusive ? `up to ${inr(r.amount_inr)}` : `below ${inr(r.amount_inr)}`;
    add(
      "family_income_max",
      r,
      statusOf(v, () => (r.inclusive ? v! <= r.amount_inr : v! < r.amount_inr)),
      `Annual family income ${limit}. ${yours(v === null ? null : inr(v))}`,
      "family_income",
    );
  }

  if (rules.other_scholarship_allowed && !rules.other_scholarship_allowed.allowed) {
    const r = rules.other_scholarship_allowed;
    const v = p.other_scholarship;
    add(
      "other_scholarship_allowed",
      r,
      statusOf(v, () => v === false),
      `You can't hold another scholarship at the same time. ${yours(v === null ? null : v ? "you have one" : "you don't have one")}`,
      "other_scholarship",
    );
  }

  for (const c of rules.other_conditions ?? []) {
    const answer = confirmations[c.id];
    const status: RuleStatus = answer === undefined ? "unconfirmed" : answer ? "met" : "not_met";
    add(`other_conditions.${c.id}`, c, status, c.text);
  }
  return reasons;
}

/**
 * Verdict from mandatory rules only (optional rules just add reasons):
 * any not_met → likely_not_eligible (a value you gave fails a rule, which is definite);
 * otherwise any missing or unconfirmed → needs_details; otherwise likely_eligible.
 */
export function matchScheme(record: Pick<SchemeRecord, "rules">, profile: MatchProfile, confirmations: Confirmations = {}): MatchResult {
  const reasons = evaluateRules(record.rules, profile, confirmations);
  const mandatory = reasons.filter((r) => r.mandatory);
  const verdict: Verdict = mandatory.some((r) => r.status === "not_met")
    ? "likely_not_eligible"
    : mandatory.some((r) => r.status === "missing" || r.status === "unconfirmed")
      ? "needs_details"
      : "likely_eligible";
  const missingFields = [...new Set(mandatory.flatMap((r) => (r.field ? [r.field] : [])))];
  return { verdict, reasons, missingFields };
}

export type DeadlineStatus = "open" | "not_open_yet" | "closed" | "unverified";

/**
 * Separate from eligibility. "unverified" unless the deadline was checked on the official portal
 * (deadline_verified_on). `today` is an ISO date (YYYY-MM-DD) in India time; ISO dates compare as strings.
 */
export function deadlineStatus(
  record: Pick<SchemeRecord, "application_open" | "application_deadline" | "deadline_verified_on">,
  today: string,
): DeadlineStatus {
  const { application_open, application_deadline, deadline_verified_on } = record;
  if (!application_deadline || !deadline_verified_on) return "unverified";
  if (today > application_deadline) return "closed";
  if (application_open && today < application_open) return "not_open_yet";
  return "open";
}

/** Today's date in India (YYYY-MM-DD), whatever the device or server timezone. */
export const todayInIndia = (now = new Date()) => now.toLocaleDateString("en-CA", { timeZone: "Asia/Kolkata" });
