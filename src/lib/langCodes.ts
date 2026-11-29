import type { Language } from "../types";

/** BCP 47 codes for the lang attribute, so screen readers pick the right voice and CSS picks script line heights. */
export const LANG_CODE: Record<Language, string> = {
  English: "en",
  Hindi: "hi",
  Bengali: "bn",
  Marathi: "mr",
  Telugu: "te",
  Tamil: "ta",
  Gujarati: "gu",
  Urdu: "ur",
  Kannada: "kn",
  Odia: "or",
  Malayalam: "ml",
  Punjabi: "pa",
};
