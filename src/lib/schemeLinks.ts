import type { Scheme } from "../services/api";

export const MYSCHEME_SEARCH_URL = "https://www.myscheme.gov.in/search";

export type SchemeLink = { href: string; label: string; applyLabel: string };

const MYSCHEME_LINK: SchemeLink = {
  href: MYSCHEME_SEARCH_URL,
  label: "Search on myscheme.gov.in",
  applyLabel: "Search on myscheme.gov.in",
};

/** http(s) URL or "". Re-checked here because results can also come from sessionStorage, which is untrusted. */
function safeHref(raw: unknown): string {
  if (typeof raw !== "string") return "";
  try {
    const url = new URL(raw);
    return url.protocol === "https:" || url.protocol === "http:" ? url.href : "";
  } catch {
    return "";
  }
}

/**
 * Links for a scheme, most relevant first. The server only keeps http(s) links (and only .gov.in/.nic.in
 * when ungrounded). Ungrounded links are model guesses, so they're labelled unverified and paired with myscheme.gov.in.
 */
export function schemeLinks(scheme: Scheme, grounded: boolean): SchemeLink[] {
  const href = safeHref(scheme.officialLink);
  if (!href) return [MYSCHEME_LINK];
  if (grounded) return [{ href, label: "Official portal", applyLabel: "Apply on the official portal" }];
  const unverified = "Department website (unverified)";
  return [{ href, label: unverified, applyLabel: unverified }, MYSCHEME_LINK];
}
