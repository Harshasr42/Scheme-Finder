// zod-free helpers for records, safe to import in the browser.
import type { SchemeRecord } from "./schemeRecord.js";

/** Top-level fields the source didn't give (null or empty): shown as "not stated in the source". */
export function unknownFields(record: SchemeRecord): string[] {
  return Object.entries(record)
    .filter(([k, v]) => v === null || (Array.isArray(v) && v.length === 0 && k !== "keywords"))
    .map(([k]) => k)
    .filter((k) => !(k === "state" && record.level === "central")); // central schemes have no state by design
}
