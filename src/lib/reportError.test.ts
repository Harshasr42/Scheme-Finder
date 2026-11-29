import { describe, expect, it } from "vitest";
import { reportErrorHref } from "./reportError";

describe("reportErrorHref", () => {
  it("is null while the target is unset or not https/mailto", () => {
    expect(reportErrorHref("a", "A", "https://x/#/verified/a", "")).toBeNull();
    expect(reportErrorHref("a", "A", "p", "javascript:alert(1)")).toBeNull();
  });

  it("pre-fills a GitHub issue or an email with the scheme id and page", () => {
    const gh = new URL(reportErrorHref("nsp-x", "X", "https://site/#/verified/nsp-x", "https://github.com/o/r/issues/new")!);
    expect(gh.searchParams.get("title")).toBe("Data error: X (nsp-x)");
    expect(gh.searchParams.get("body")).toContain("https://site/#/verified/nsp-x");
    expect(reportErrorHref("nsp-x", "X", "p", "mailto:team@example.org")).toMatch(/^mailto:team@example\.org\?subject=/);
  });
});
