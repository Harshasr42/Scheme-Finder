import type { Scheme } from "../services/api";

export const MYSCHEME_SEARCH_URL = "https://www.myscheme.gov.in/search";

export type SchemeLink = { href: string; label: string; applyLabel: string };

const MYSCHEME_LINK: SchemeLink = {
  href: MYSCHEME_SEARCH_URL,
  label: "Search on myscheme.gov.in",
  applyLabel: "Search on myscheme.gov.in",
};

/**
 * Links for a scheme, most relevant first. The server only keeps http(s) links (and only .gov.in/.nic.in
 * when ungrounded). Ungrounded links are model guesses, so they're labelled unverified and paired with myscheme.gov.in.
 */
export function schemeLinks(scheme: Scheme, grounded: boolean): SchemeLink[] {
  if (!scheme.officialLink) return [MYSCHEME_LINK];
  if (grounded) return [{ href: scheme.officialLink, label: "Official Portal", applyLabel: "Apply on Official Portal" }];
  const unverified = "Department website (unverified)";
  return [{ href: scheme.officialLink, label: unverified, applyLabel: unverified }, MYSCHEME_LINK];
}
