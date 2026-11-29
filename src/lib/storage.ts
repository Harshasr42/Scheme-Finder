// Best-effort Web Storage helpers. Storage can be full, disabled or blocked (private mode),
// so every access is wrapped and failures fall back to "nothing stored".

export const STORAGE_PREFIX = "yojanasetu:v3:"; // bump when stored shapes change

type Area = "local" | "session";

const area = (which: Area): Storage => (which === "local" ? window.localStorage : window.sessionStorage);

export function readJson(which: Area, key: string): unknown {
  try {
    const raw = area(which).getItem(STORAGE_PREFIX + key);
    return raw === null ? undefined : JSON.parse(raw);
  } catch {
    return undefined;
  }
}

export function writeJson(which: Area, key: string, value: unknown): void {
  try {
    area(which).setItem(STORAGE_PREFIX + key, JSON.stringify(value));
  } catch {
    // Ignore: persistence is a convenience, never a requirement.
  }
}

export function removeKey(which: Area, key: string): void {
  try {
    area(which).removeItem(STORAGE_PREFIX + key);
  } catch {
    // Ignore.
  }
}
