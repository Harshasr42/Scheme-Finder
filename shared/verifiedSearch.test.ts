import { describe, expect, it } from "vitest";
import { EMPTY_MATCH_PROFILE } from "./match";
import { fixture } from "./testFixtures";
import { searchVerified } from "./verifiedSearch";

const other = { ...fixture, id: "test-pre-matric", name: "Test Pre-Matric Scholarship", keywords: ["pre matric", "school"], rules: {} };
const records = [fixture, other];

describe("searchVerified", () => {
  it("matches every query word against name, keywords, ministry and portal (prefixes allowed)", () => {
    expect(searchVerified(records, "post matric", EMPTY_MATCH_PROFILE).map((h) => h.record.id)).toEqual(["test-post-matric"]);
    expect(searchVerified(records, "schol", EMPTY_MATCH_PROFILE)).toHaveLength(2);
    expect(searchVerified(records, "nsp school", EMPTY_MATCH_PROFILE).map((h) => h.record.id)).toEqual(["test-pre-matric"]);
    expect(searchVerified(records, "farmer", EMPTY_MATCH_PROFILE)).toEqual([]);
  });

  it("returns everything for an empty query, best verdict first", () => {
    const hits = searchVerified(records, "", EMPTY_MATCH_PROFILE);
    expect(hits.map((h) => [h.record.id, h.verdict])).toEqual([
      ["test-pre-matric", "likely_eligible"],
      ["test-post-matric", "needs_details"],
    ]);
  });
});
