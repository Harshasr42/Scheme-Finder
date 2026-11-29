/** Returns the URL only if it is an absolute http(s) URL; otherwise "". Blocks javascript:, data:, etc. */
export function sanitizeUrl(raw: unknown): string {
  if (typeof raw !== "string") return "";
  try {
    const url = new URL(raw.trim());
    return url.protocol === "https:" || url.protocol === "http:" ? url.href : "";
  } catch {
    return "";
  }
}

/** Returns the URL only if it is http(s) on a .gov.in or .nic.in host; otherwise "". */
export function officialGovUrl(raw: unknown): string {
  const href = sanitizeUrl(raw);
  if (!href) return "";
  const host = new URL(href).hostname.toLowerCase();
  return /(^|\.)(gov|nic)\.in$/.test(host) ? href : "";
}

/** Strips characters that could close our prompt delimiters, and collapses whitespace. */
export function sanitizePromptText(value: string): string {
  return value.replace(/[<>`]/g, "").replace(/\s+/g, " ").trim();
}

/** Stable, URL-safe id derived from a scheme's name and level. */
export function schemeId(name: string, level: string): string {
  const slug = `${level}-${name}`
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
  return slug.slice(0, 120) || "scheme";
}

/** Parses model output as JSON, tolerating ```json fences or surrounding prose. */
export function extractJson(text: string): unknown {
  const trimmed = text.trim();
  try {
    return JSON.parse(trimmed);
  } catch {
    const match = trimmed.match(/```(?:json)?\s*([\s\S]*?)```/) ?? trimmed.match(/(\[[\s\S]*\]|\{[\s\S]*\})/);
    if (!match) throw new Error("Model response was not JSON");
    return JSON.parse(match[1]);
  }
}
