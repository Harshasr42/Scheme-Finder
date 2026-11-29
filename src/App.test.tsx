// @vitest-environment jsdom
import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import App from "./App";

// Full UI flow with /api/* mocked at fetch: no Gemini key or server needed.

const scheme = {
  id: "mock-post-matric",
  name: "Mock Post Matric Scholarship",
  ministry: "Mock Ministry",
  level: "Central",
  category: "Education",
  description: "Mock description.",
  benefits: "Mock benefits.",
  eligibilityCriteria: ["Mock criterion."],
  officialLink: "https://scholarships.gov.in/",
};
const eligibility = {
  verdict: "likely_eligible",
  reasoning: "Mock reasoning.",
  simplifiedExplanation: "Mock explanation.",
  missingRequirements: [],
  documentChecklist: ["Income certificate"],
};
const ok = (data: unknown) => ({ ok: true, data });
const fail = (message: string) => ({ ok: false, error: { code: "UPSTREAM_ERROR", message } });

/** Answers each /api path from a queue (last answer repeats). Returns the mock to inspect calls. */
function mockApi(responses: Record<string, unknown[]>) {
  const fetchMock = vi.fn(async (path: string, _init?: RequestInit) => {
    const queue = responses[path];
    if (!queue) throw new Error(`unexpected request to ${path}`);
    const body = queue.length > 1 ? queue.shift() : queue[0];
    return new Response(JSON.stringify(body), { headers: { "Content-Type": "application/json" } });
  });
  vi.stubGlobal("fetch", fetchMock);
  return fetchMock;
}

afterEach(() => vi.unstubAllGlobals());

async function searchFromHome(query: string) {
  render(<App />);
  await userEvent.type(screen.getByRole("searchbox", { name: "Search scholarships" }), query);
  await userEvent.click(screen.getByRole("button", { name: "Search" }));
}

describe("home → results → scheme page", () => {
  it("labels AI results Not verified and caps the verdict at 'Possibly eligible (unverified)'", async () => {
    const fetchMock = mockApi({ "/api/search": [ok({ schemes: [scheme], grounded: true })], "/api/eligibility": [ok(eligibility)] });
    await searchFromHome("post matric");

    const result = await screen.findByRole("button", { name: /Mock Post Matric Scholarship/ });
    expect(within(result).getByText("Not verified")).toBeInTheDocument();
    expect(JSON.parse(fetchMock.mock.calls[0][1]!.body as string).query).toBe("post matric");

    await userEvent.click(result);
    expect(await screen.findByRole("heading", { level: 1, name: "Mock Post Matric Scholarship" })).toBeInTheDocument();
    expect(await screen.findByText("Possibly eligible (unverified)")).toBeInTheDocument();
    expect(screen.queryByText("Likely eligible")).not.toBeInTheDocument();
    expect(window.location.hash).toBe("#/schemes/mock-post-matric");
  });

  it("shows a search error with a retry that runs the search again", async () => {
    const fetchMock = mockApi({ "/api/search": [fail("The AI service is busy right now."), ok({ schemes: [scheme], grounded: true })] });
    await searchFromHome("post matric");

    expect(await screen.findByRole("alert")).toHaveTextContent("Couldn't load schemes");
    expect(screen.getByText("The AI service is busy right now.")).toBeInTheDocument();
    await userEvent.click(screen.getByRole("button", { name: "Try again" }));
    expect(await screen.findByRole("button", { name: /Mock Post Matric Scholarship/ })).toBeInTheDocument();
    expect(fetchMock).toHaveBeenCalledTimes(2);
  });

  it("says what to try next when nothing matches", async () => {
    mockApi({ "/api/search": [ok({ schemes: [], grounded: true })] });
    await searchFromHome("nursing diploma");
    expect(await screen.findByRole("heading", { name: "No schemes found" })).toBeInTheDocument();
  });

  it("never shows an eligibility error as a verdict", async () => {
    mockApi({
      "/api/search": [ok({ schemes: [scheme], grounded: true })],
      "/api/eligibility": [fail("The AI service couldn't complete this request.")],
    });
    await searchFromHome("post matric");
    await userEvent.click(await screen.findByRole("button", { name: /Mock Post Matric Scholarship/ }));

    expect(await screen.findByText("Couldn't check eligibility")).toBeInTheDocument();
    expect(screen.queryByText(/not eligible/i)).not.toBeInTheDocument();
  });

  it("warns when results come from the ungrounded fallback", async () => {
    mockApi({ "/api/search": [ok({ schemes: [scheme], grounded: false })] });
    await searchFromHome("post matric");
    expect(await screen.findByText(/may be out of date/)).toBeInTheDocument();
  });
});

describe("profile", () => {
  it("saves answers on this device and clears them", async () => {
    window.location.hash = "#/profile";
    render(<App />);
    await userEvent.type(screen.getByLabelText("Age"), "19");
    await userEvent.click(screen.getByRole("switch", { name: "I'm a student" }));
    expect(screen.getByRole("switch", { name: "I'm a student" })).toHaveAttribute("aria-checked", "true");
    expect(JSON.parse(localStorage.getItem("yojanasetu:v3:profile")!)).toMatchObject({ age: 19, isStudent: true });

    await userEvent.click(screen.getByRole("button", { name: "Clear saved details" }));
    expect(screen.getByLabelText("Age")).toHaveValue(null);
    expect(screen.getByRole("switch", { name: "I'm a student" })).toHaveAttribute("aria-checked", "false");
  });
});
