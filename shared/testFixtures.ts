import type { SchemeRecord } from "./schemeRecord";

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
