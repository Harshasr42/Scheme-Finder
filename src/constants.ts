import type { UserProfile } from "./services/api";

// Option lists live in shared/ so the server validates against the same values.
export { CATEGORIES, GENDERS, LANGUAGES, STATES } from "../shared/constants";

export const INITIAL_PROFILE: UserProfile = {
  age: 0,
  gender: "",
  state: "Maharashtra",
  category: "General",
  annualIncome: 0,
  occupation: "",
  isStudent: false,
  isFarmer: false,
  isPWD: false,
  isBPL: false,
};
