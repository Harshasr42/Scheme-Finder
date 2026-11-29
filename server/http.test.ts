import { afterEach, describe, expect, it, vi } from "vitest";
import { z } from "zod";
import searchHandler from "../api/search";
import eligibilityHandler from "../api/eligibility";
import { normalizeSchemes } from "./gemini";
import { handleJsonPost, NotFoundError } from "./http";

const post = (body: string, method = "POST") =>
  new Request("http://localhost/api/x", { method, body: method === "GET" ? undefined : body });
const json = async (response: Response) => ({ status: response.status, body: await response.json() });
const schema = z.object({ query: z.string().max(10) });
const run = (fn: () => Promise<unknown>) => (request: Request) =>
  handleJsonPost(request, { route: "test", perMinute: 10, schema, run: fn });

afterEach(() => {
  vi.unstubAllEnvs();
  vi.restoreAllMocks();
});

describe("handleJsonPost (shared /api pipeline)", () => {
  it("rejects anything but POST with 405 and an Allow header", async () => {
    const response = await run(async () => "x")(post("", "GET"));
    expect(response.status).toBe(405);
    expect(response.headers.get("Allow")).toBe("POST");
  });

  it("returns 400 BAD_REQUEST for invalid JSON, oversized bodies and schema failures", async () => {
    const handle = run(async () => "x");
    expect(await json(await handle(post("{not json")))).toMatchObject({ status: 400, body: { ok: false, error: { code: "BAD_REQUEST" } } });
    expect(await json(await handle(post(JSON.stringify({ query: "x".repeat(40_000) }))))).toMatchObject({
      status: 400,
      body: { error: { message: "Request is too large." } },
    });
    const invalid = await json(await handle(post(JSON.stringify({ query: "far too long a query" }))));
    expect(invalid).toMatchObject({ status: 400, body: { error: { code: "BAD_REQUEST" } } });
    expect(invalid.body.error.message).toMatch(/^Invalid query:/);
  });

  it("wraps a successful result as { ok: true, data }", async () => {
    expect(await json(await run(async () => ({ hello: "world" }))(post('{"query":"hi"}')))).toEqual({
      status: 200,
      body: { ok: true, data: { hello: "world" } },
    });
  });

  it("maps NotFoundError to 404 with its message", async () => {
    const response = await run(async () => {
      throw new NotFoundError("No verified scheme with that id.");
    })(post('{"query":"hi"}'));
    expect(await json(response)).toEqual({
      status: 404,
      body: { ok: false, error: { code: "NOT_FOUND", message: "No verified scheme with that id." } },
    });
  });

  it("maps an upstream 429 to a busy message and never logs the API key", async () => {
    vi.stubEnv("GEMINI_API_KEY", "AIzaTESTKEY_abcdefghijklmnopqrstu");
    const log = vi.spyOn(console, "error").mockImplementation(() => {});
    const response = await run(async () => {
      throw Object.assign(new Error("quota exceeded for key AIzaTESTKEY_abcdefghijklmnopqrstu"), { status: 429 });
    })(post('{"query":"hi"}'));
    expect(await json(response)).toMatchObject({
      status: 502,
      body: { error: { code: "UPSTREAM_ERROR", message: expect.stringMatching(/busy/) } },
    });
    const logged = log.mock.calls.flat().join(" ");
    expect(logged).toContain("[REDACTED]");
    expect(logged).not.toContain("AIzaTESTKEY");
  });

  it("hides internal error details from the client", async () => {
    vi.spyOn(console, "error").mockImplementation(() => {});
    const response = await run(async () => {
      throw new Error("stack trace with secrets");
    })(post('{"query":"hi"}'));
    const { body } = await json(response);
    expect(JSON.stringify(body)).not.toContain("secrets");
  });
});

describe("API handlers without a Gemini key", () => {
  it("/api/search returns 500 CONFIG_ERROR instead of crashing", async () => {
    vi.stubEnv("GEMINI_API_KEY", "");
    vi.spyOn(console, "error").mockImplementation(() => {});
    const response = await searchHandler.fetch(
      new Request("http://localhost/api/search", { method: "POST", body: '{"query":"post matric"}' }),
    );
    expect(await json(response)).toMatchObject({ status: 500, body: { ok: false, error: { code: "CONFIG_ERROR" } } });
  });

  it("/api/eligibility validates the scheme before calling the AI", async () => {
    const response = await eligibilityHandler.fetch(
      new Request("http://localhost/api/eligibility", { method: "POST", body: JSON.stringify({ profile: {}, scheme: {} }) }),
    );
    expect((await json(response)).status).toBe(400);
  });
});

describe("normalizeSchemes (model output)", () => {
  const item = (overrides: Record<string, unknown> = {}) => ({
    name: "Post Matric Scholarship",
    ministry: "Ministry",
    level: "Central",
    category: "Education",
    description: "d",
    benefits: "b",
    eligibilityCriteria: ["c"],
    officialLink: "https://scholarships.gov.in/",
    ...overrides,
  });

  it("drops malformed items and duplicates instead of failing the search", () => {
    const schemes = normalizeSchemes([null, "text", item(), item(), item({ name: "" })]);
    expect(schemes.map((s) => s.name)).toEqual(["Post Matric Scholarship"]);
  });

  it("never keeps a javascript: link", () => {
    expect(normalizeSchemes([item({ officialLink: "javascript:alert(1)" })])[0].officialLink).toBe("");
  });

  it("keeps only government links when results are ungrounded", () => {
    const [gov] = normalizeSchemes([item()], { govLinksOnly: true });
    const [other] = normalizeSchemes([item({ officialLink: "https://scholarship-help.example.com/" })], { govLinksOnly: true });
    expect(gov.officialLink).toBe("https://scholarships.gov.in/");
    expect(other.officialLink).toBe("");
  });
});
