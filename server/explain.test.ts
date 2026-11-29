import { describe, expect, it } from "vitest";
import { EMPTY_MATCH_PROFILE } from "../shared/match";
import { fixture } from "../shared/testFixtures";
import { explainScheme, type Generate } from "./explain";
import { NotFoundError } from "./http";
import handler from "../api/explain";

const records = [fixture];
const input = (overrides = {}) => ({
  schemeId: fixture.id,
  language: "English" as const,
  profile: { ...EMPTY_MATCH_PROFILE, level_of_study: "ug" as const, family_income: 0 },
  confirmations: {},
  ...overrides,
});
const aiText = (summary: string) =>
  JSON.stringify({ summary, reasons: ["r1", "r2"], benefits: ["b"], documents: ["d"], how_to_apply: ["h"] });
const returns =
  (text: string): Generate =>
  async () =>
    text;

describe("explainScheme (Gemini mocked)", () => {
  it("looks the record up on the server and rejects unknown ids", async () => {
    await expect(explainScheme(input({ schemeId: "made-up" }), records, returns(aiText("x")))).rejects.toBeInstanceOf(NotFoundError);
  });

  it("takes the verdict from code, never from the AI", async () => {
    const result = await explainScheme(input(), records, returns(aiText("You are definitely eligible!")));
    expect(result.verdict).toBe("likely_eligible");
    const blank = await explainScheme(input({ profile: EMPTY_MATCH_PROFILE }), records, returns(aiText("You qualify.")));
    expect(blank.verdict).toBe("needs_details");
  });

  it("keeps AI text whose numbers all come from the record", async () => {
    const result = await explainScheme(input(), records, returns(aiText("Your family income ₹0 is within the ₹2,50,000 limit.")));
    expect(result.aiRejected).toBe(false);
    expect(result.ai?.summary).toContain("₹2,50,000");
  });

  it("drops AI text that adds a number", async () => {
    const result = await explainScheme(input(), records, returns(aiText("You get ₹12,000 every year.")));
    expect(result).toMatchObject({ ai: null, aiRejected: true, verdict: "likely_eligible" });
  });

  it("drops AI text that adds or loses list items, or isn't JSON", async () => {
    const extra = JSON.stringify({ summary: "s", reasons: ["r1", "r2", "r3"], benefits: ["b"], documents: ["d"], how_to_apply: ["h"] });
    expect((await explainScheme(input(), records, returns(extra))).ai).toBeNull();
    expect((await explainScheme(input(), records, returns("Sorry, I can't."))).ai).toBeNull();
  });

  it("sends the model only the verified payload, with the language", async () => {
    let prompt = "";
    await explainScheme(input({ language: "Kannada" }), records, async (p) => ((prompt = p), aiText("s")));
    expect(prompt).toContain("Language: Kannada");
    expect(prompt).toContain(fixture.name);
    expect(prompt).not.toContain("source_url");
  });
});

describe("POST /api/explain", () => {
  const post = (body: unknown) =>
    handler.fetch(new Request("http://localhost/api/explain", { method: "POST", body: JSON.stringify(body) }));

  it("returns 404 for a scheme that isn't verified, without calling the AI", async () => {
    const response = await post(input({ schemeId: "not-a-real-scheme" }));
    expect(response.status).toBe(404);
    expect(await response.json()).toMatchObject({ ok: false, error: { code: "NOT_FOUND" } });
  });

  it("returns 400 for ids that aren't slugs, and for unknown profile fields", async () => {
    expect((await post(input({ schemeId: "../etc" }))).status).toBe(400);
    expect((await post(input({ profile: { ...EMPTY_MATCH_PROFILE, aadhaar: "1234" } }))).status).toBe(400);
  });
});
