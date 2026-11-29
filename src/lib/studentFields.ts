import type { ProfileField } from "../../shared/match";
import {
  COURSE_TYPES,
  EMPTY_STUDENT,
  INSTITUTION_TYPES,
  LEVEL_LABELS,
  LEVELS_OF_STUDY,
  MINORITIES,
  MODE_LABELS,
  PARENT_OCCUPATIONS,
  STUDY_MODES,
  type StudentDetails,
} from "../../shared/studentOptions";
import { CATEGORIES, GENDERS, STATES } from "../constants";
import type { UserProfile } from "../services/api";

export type FieldKey = ProfileField | "year_of_study" | "hosteller" | "aadhaar_bank_linked";
export type Answers = { profile: UserProfile; student: StudentDetails };
export type AnswerPatch = { profile?: Partial<UserProfile>; student?: Partial<StudentDetails> };

type Option = { value: string; label: string };
type Base = { label: string; /** One line: why we ask. */ why: string };
export type Question = Base &
  (
    | { kind: "select"; options: Option[]; read: (a: Answers) => string | null; write: (v: string | null) => AnswerPatch }
    | {
        kind: "number";
        min: number;
        max: number;
        integer?: boolean;
        errorText: string;
        read: (a: Answers) => number | null;
        write: (v: number | null) => AnswerPatch;
      }
    | { kind: "yesno"; read: (a: Answers) => boolean | null; write: (v: boolean | null) => AnswerPatch }
  );

const opts = (values: readonly string[], label: (v: string) => string = (v) => v): Option[] =>
  values.map((value) => ({ value, label: label(value) }));

// Student answers that map 1:1 onto StudentDetails.
const studentSelect = <K extends keyof StudentDetails>(key: K, base: Base, options: Option[]): Question => ({
  ...base,
  kind: "select",
  options,
  read: (a) => a.student[key] as string | null,
  write: (v) => ({ student: { [key]: v } as Partial<StudentDetails> }),
});
const studentNumber = <K extends keyof StudentDetails>(
  key: K,
  base: Base,
  range: { min: number; max: number; integer?: boolean; errorText: string },
): Question => ({
  ...base,
  kind: "number",
  ...range,
  read: (a) => a.student[key] as number | null,
  write: (v) => ({ student: { [key]: v } as Partial<StudentDetails> }),
});
const studentYesNo = <K extends keyof StudentDetails>(key: K, base: Base): Question => ({
  ...base,
  kind: "yesno",
  read: (a) => a.student[key] as boolean | null,
  write: (v) => ({ student: { [key]: v } as Partial<StudentDetails> }),
});

/** Every question, with a one-line "why we ask". Never Aadhaar number, phone or exact address. */
export const QUESTIONS: Record<FieldKey, Question> = {
  level_of_study: studentSelect(
    "level_of_study",
    { label: "Level of study", why: "Most scholarships are only for certain levels of study." },
    opts(LEVELS_OF_STUDY, (v) => LEVEL_LABELS[v as keyof typeof LEVEL_LABELS]),
  ),
  course: studentSelect("course", { label: "Course", why: "Some scholarships are only for certain courses." }, opts(COURSE_TYPES)),
  year_of_study: studentNumber(
    "year_of_study",
    { label: "Year of course", why: "Some scholarships treat first-year and continuing students differently." },
    { min: 1, max: 10, integer: true, errorText: "Enter a whole number from 1 to 10." },
  ),
  mode: studentSelect(
    "mode",
    { label: "Regular or distance", why: "Some scholarships are only for regular (full-time) students." },
    opts(STUDY_MODES, (v) => MODE_LABELS[v as keyof typeof MODE_LABELS]),
  ),
  state_of_domicile: {
    label: "State of domicile",
    why: "State scholarships are usually for students who belong to that state.",
    kind: "select",
    options: opts(STATES),
    read: (a) => a.profile.state || null,
    write: (v) => ({ profile: { state: (v ?? "") as UserProfile["state"] } }),
  },
  state_of_study: studentSelect(
    "state_of_study",
    { label: "State where you study", why: "Some scholarships depend on where your institution is." },
    opts(STATES),
  ),
  previous_marks_pct: studentNumber(
    "previous_marks_pct",
    { label: "Marks in your last exam (%)", why: "Some scholarships need minimum marks in your previous exam." },
    { min: 0, max: 100, errorText: "Enter a percentage from 0 to 100." },
  ),
  category: {
    label: "Category",
    why: "Many scholarships are for students from specific categories.",
    kind: "select",
    options: opts(CATEGORIES),
    read: (a) => a.profile.category || null,
    write: (v) => ({ profile: { category: (v ?? "") as UserProfile["category"] } }),
  },
  minority: studentSelect(
    "minority",
    {
      label: "Minority community (optional)",
      why: "Sensitive and optional. Only used to check minority scholarships, and stays on this device.",
    },
    [...opts(MINORITIES), { value: "none", label: "None of these" }],
  ),
  gender: {
    label: "Gender",
    why: "Some scholarships are only for girls or for specific genders.",
    kind: "select",
    options: opts(GENDERS),
    read: (a) => a.profile.gender || null,
    write: (v) => ({ profile: { gender: (v ?? "") as UserProfile["gender"] } }),
  },
  disability_pct: studentNumber(
    "disability_pct",
    { label: "Disability (%)", why: "Disability scholarships need a minimum certified disability %. Enter 0 if none." },
    { min: 0, max: 100, errorText: "Enter a percentage from 0 to 100." },
  ),
  family_income: {
    label: "Annual family income (₹)",
    why: "Most scholarships have a family income limit.",
    kind: "number",
    min: 0,
    max: 1_000_000_000,
    errorText: "Enter your family's yearly income in rupees (0 or more).",
    read: (a) => a.profile.annualIncome,
    write: (v) => ({ profile: { annualIncome: v } }),
  },
  parent_occupation: studentSelect(
    "parent_occupation",
    { label: "Parents' occupation", why: "A few scholarships are for children of parents in specific occupations." },
    opts(PARENT_OCCUPATIONS),
  ),
  institution_type: studentSelect(
    "institution_type",
    { label: "Type of institution", why: "Some scholarships depend on the type of institution you study at." },
    opts(INSTITUTION_TYPES),
  ),
  hosteller: studentYesNo("hosteller", {
    label: "Do you live in a hostel?",
    why: "Some scholarships pay different amounts to hostellers.",
  }),
  other_scholarship: studentYesNo("other_scholarship", {
    label: "Do you get another scholarship?",
    why: "Many scholarships can't be combined with another one.",
  }),
  aadhaar_bank_linked: studentYesNo("aadhaar_bank_linked", {
    label: "Is your bank account linked to Aadhaar?",
    why: "Scholarships are usually paid into an Aadhaar-linked account. We never ask for your Aadhaar number.",
  }),
};

/** Questions shown in the profile's Student section (general-profile fields are asked above it). Hidden while a list has no values yet. */
export const STUDENT_SECTION: FieldKey[] = (
  [
    "level_of_study",
    "course",
    "year_of_study",
    "mode",
    "state_of_study",
    "previous_marks_pct",
    "minority",
    "disability_pct",
    "parent_occupation",
    "institution_type",
    "hosteller",
    "other_scholarship",
    "aadhaar_bank_linked",
  ] as FieldKey[]
).filter((k) => QUESTIONS[k].kind !== "select" || (QUESTIONS[k] as { options: Option[] }).options.length > 0);

export const hasStudentAnswers = (student: StudentDetails) => JSON.stringify(student) !== JSON.stringify(EMPTY_STUDENT);
