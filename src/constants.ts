import { UserProfile } from "./services/geminiService";

export const STATES = [
  "Andhra Pradesh", "Arunachal Pradesh", "Assam", "Bihar", "Chhattisgarh", "Goa", "Gujarat", "Haryana", 
  "Himachal Pradesh", "Jharkhand", "Karnataka", "Kerala", "Madhya Pradesh", "Maharashtra", "Manipur", 
  "Meghalaya", "Mizoram", "Nagaland", "Odisha", "Punjab", "Rajasthan", "Sikkim", "Tamil Nadu", 
  "Telangana", "Tripura", "Uttar Pradesh", "Uttarakhand", "West Bengal", "Delhi", "Puducherry"
];

export const CATEGORIES = ["General", "OBC", "SC", "ST"];

export const LANGUAGES = [
  "English", "Hindi", "Bengali", "Marathi", "Telugu", "Tamil", "Gujarati", "Urdu", "Kannada", "Odia", "Malayalam", "Punjabi"
];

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
