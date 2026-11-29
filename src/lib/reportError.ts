import { REPORT_ERROR_URL } from "../config";

/** Pre-filled link for reporting a data error on a verified scheme, or null while REPORT_ERROR_URL is unset. */
export function reportErrorHref(schemeId: string, schemeName: string, pageUrl: string, base = REPORT_ERROR_URL): string | null {
  if (!base) return null;
  const title = `Data error: ${schemeName} (${schemeId})`;
  const body = `Scheme: ${schemeId}\nPage: ${pageUrl}\n\nWhat is wrong, and where did you see the correct information (link)?\n`;
  const url = new URL(base);
  if (url.protocol === "mailto:") {
    url.searchParams.set("subject", title);
    url.searchParams.set("body", body);
  } else if (url.protocol === "https:") {
    url.searchParams.set("title", title);
    url.searchParams.set("body", body);
  } else {
    return null;
  }
  return url.href;
}
