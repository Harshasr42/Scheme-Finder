// Option lists shared by scheme records (rules), the student profile form and the matcher. No zod here,
// so the browser can import it. These are a neutral taxonomy, not scheme facts: add a value only when a
// verified record needs it, and keep the key stable once records use it.

export const LEVELS_OF_STUDY = [
  "class_1_5",
  "class_6_8",
  "class_9_10",
  "class_11_12",
  "iti",
  "diploma",
  "ug",
  "pg",
  "mphil_phd",
] as const;

export const STUDY_MODES = ["regular", "distance"] as const;

/** The six communities notified as minorities under the National Commission for Minorities Act. */
export const MINORITIES = ["Muslim", "Christian", "Sikh", "Buddhist", "Jain", "Parsi"] as const;

// Grown record by record. Empty until a verified record needs a value.
export const COURSE_TYPES: readonly string[] = [];
export const PARENT_OCCUPATIONS: readonly string[] = [];
export const INSTITUTION_TYPES: readonly string[] = [];

export const LEVEL_LABELS: Record<LevelOfStudy, string> = {
  class_1_5: "Class 1–5",
  class_6_8: "Class 6–8",
  class_9_10: "Class 9–10",
  class_11_12: "Class 11–12",
  iti: "ITI",
  diploma: "Diploma / Polytechnic",
  ug: "Undergraduate (UG)",
  pg: "Postgraduate (PG)",
  mphil_phd: "M.Phil / PhD",
};

export const MODE_LABELS: Record<StudyMode, string> = { regular: "Regular", distance: "Distance / correspondence" };

export type LevelOfStudy = (typeof LEVELS_OF_STUDY)[number];
export type StudyMode = (typeof STUDY_MODES)[number];
export type Minority = (typeof MINORITIES)[number];
