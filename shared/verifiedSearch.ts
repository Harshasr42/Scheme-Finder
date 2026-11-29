import { matchScheme, type Confirmations, type MatchProfile } from "./match.js";
import type { SchemeRecord } from "./schemeRecord.js";
import type { Verdict } from "./schemas.js";

export type VerifiedHit = { record: SchemeRecord; verdict: Verdict };

const ORDER: Record<Verdict, number> = { likely_eligible: 0, needs_details: 1, likely_not_eligible: 2 };
const words = (text: string) =>
  text
    .toLowerCase()
    .split(/[^\p{L}\p{N}]+/u)
    .filter((w) => w.length >= 2);

/**
 * Verified records matching the query: every query word must appear in the name, keywords, ministry,
 * portal or state. An empty query matches all. Sorted likely_eligible → needs_details → likely_not_eligible.
 */
export function searchVerified(
  records: readonly SchemeRecord[],
  query: string,
  profile: MatchProfile,
  confirmations: Record<string, Confirmations> = {},
): VerifiedHit[] {
  const wanted = words(query);
  return records
    .filter((r) => {
      const haystack = words([r.name, r.ministry_or_department ?? "", r.portal, r.state ?? "", ...r.keywords].join(" "));
      return wanted.every((w) => haystack.some((h) => h.startsWith(w)));
    })
    .map((record) => ({ record, verdict: matchScheme(record, profile, confirmations[record.id]).verdict }))
    .sort((a, b) => ORDER[a.verdict] - ORDER[b.verdict] || a.record.name.localeCompare(b.record.name));
}
