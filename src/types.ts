import type { LANGUAGES } from "./constants";

export type View = "landing" | "profile" | "dashboard" | "scheme-detail";

export type Language = (typeof LANGUAGES)[number];
