import { z } from "zod";
import { CATEGORIES, GENDERS, STATES } from "./constants.js";
import { COURSE_TYPES, INSTITUTION_TYPES, LEVELS_OF_STUDY, MINORITIES, PARENT_OCCUPATIONS, STUDY_MODES } from "./studentOptions.js";

// A verified scheme record, as stored in data/schemes/<id>.json. Every value comes from the official source.
// Unknown values are null (never guessed); unknownFields() lists them so review and the UI can flag them.
// The browser only imports the types from this file; validation runs in tests, the build and the API.

const text = z.string().trim().min(1).max(2000);
const httpsUrl = z.url({ protocol: /^https$/ });
const isoDate = z.iso.date();

/** Every rule says whether it's mandatory and quotes the source sentence it came from. */
const ruleBase = { mandatory: z.boolean(), source_quote: text };
const anyOf = <T extends z.ZodType>(item: T) => z.object({ ...ruleBase, any_of: z.array(item).min(1) }).strict();
const fromList = (list: readonly string[], name: string) =>
  z.string().refine((v) => list.includes(v), { message: `Unknown ${name}: add it to shared/studentOptions.ts first` });

/** A rule key is present only when the source states that criterion. */
export const RulesSchema = z
  .object({
    level_of_study: anyOf(z.enum(LEVELS_OF_STUDY)),
    course: anyOf(fromList(COURSE_TYPES, "course type")),
    mode: anyOf(z.enum(STUDY_MODES)),
    state_of_domicile: anyOf(z.enum(STATES)),
    state_of_study: anyOf(z.enum(STATES)),
    min_marks: z.object({ ...ruleBase, percent: z.number().min(0).max(100) }).strict(),
    category: anyOf(z.enum(CATEGORIES)),
    minority: anyOf(z.enum(MINORITIES)),
    gender: anyOf(z.enum(GENDERS)),
    disability_pct: z.object({ ...ruleBase, min: z.number().min(0).max(100) }).strict(),
    /** inclusive follows the source wording: "not exceeding" → true, "less than" → false. */
    family_income_max: z.object({ ...ruleBase, amount_inr: z.number().int().min(0), inclusive: z.boolean() }).strict(),
    parent_occupation: anyOf(fromList(PARENT_OCCUPATIONS, "parent occupation")),
    institution_type: anyOf(fromList(INSTITUTION_TYPES, "institution type")),
    /** false: the student must not hold another scholarship. */
    other_scholarship_allowed: z.object({ ...ruleBase, allowed: z.boolean() }).strict(),
    /** Conditions code can't check; the student confirms each one. */
    other_conditions: z.array(z.object({ ...ruleBase, id: z.string().regex(/^[a-z0-9_]+$/), text }).strict()),
  })
  .partial()
  .strict();

export const SchemeRecordSchema = z
  .object({
    id: z.string().regex(/^[a-z0-9]+(-[a-z0-9]+)*$/, "lowercase letters, digits and single hyphens only (no dots)").max(80),
    name: text,
    level: z.enum(["central", "state"]),
    state: z.enum(STATES).nullable(),
    ministry_or_department: text.nullable(),
    portal: z.enum(["NSP", "SSP Karnataka", "other"]),
    official_url: httpsUrl.nullable(),
    guideline_url: httpsUrl.nullable(),
    source_url: httpsUrl,
    academic_year: z.string().regex(/^\d{4}-\d{2}$/, "e.g. 2026-27").nullable(),
    fresh_or_renewal: z.enum(["fresh", "renewal", "both"]).nullable(),
    application_open: isoDate.nullable(),
    application_deadline: isoDate.nullable(),
    /** Date the deadline was checked against the official portal. null → shown as unverified. */
    deadline_verified_on: isoDate.nullable(),
    last_verified: isoDate,
    review_status: z.enum(["draft", "approved"]),
    requires_nsp_otr: z.boolean().nullable(),
    rules: RulesSchema,
    benefits: z.array(text),
    documents: z.array(text),
    how_to_apply: z.array(text),
    grievance_url: httpsUrl.nullable(),
    /** Search words (e.g. "post matric", "SC"); not shown as facts. */
    keywords: z.array(z.string().trim().min(1).max(60)),
  })
  .strict()
  .superRefine((r, ctx) => {
    const issue = (path: string, message: string) => ctx.addIssue({ code: "custom", path: [path], message });
    if (r.level === "state" && !r.state) issue("state", "a state scheme needs its state");
    if (r.level === "central" && r.state) issue("state", "a central scheme has no state");
    if (r.deadline_verified_on && !r.application_deadline) issue("deadline_verified_on", "set only with application_deadline");
    const ids = (r.rules.other_conditions ?? []).map((c) => c.id);
    if (new Set(ids).size !== ids.length) issue("rules", "other_conditions ids must be unique");
  });

export type SchemeRecord = z.infer<typeof SchemeRecordSchema>;
export type SchemeRules = SchemeRecord["rules"];

/** Top-level fields the source didn't give (null or empty): shown as "not stated in the source". */
export function unknownFields(record: SchemeRecord): string[] {
  return Object.entries(record)
    .filter(([k, v]) => v === null || (Array.isArray(v) && v.length === 0 && k !== "keywords"))
    .map(([k]) => k)
    .filter((k) => !(k === "state" && record.level === "central")); // central schemes have no state by design
}
