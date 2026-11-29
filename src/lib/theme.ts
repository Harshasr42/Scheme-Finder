import { readJson, writeJson } from "./storage";

export type ThemePref = "system" | "light" | "dark";

const KEY = "theme"; // index.html reads the same key before first paint
const darkQuery = () => window.matchMedia("(prefers-color-scheme: dark)");

export function loadThemePref(): ThemePref {
  const saved = readJson("local", KEY);
  return saved === "light" || saved === "dark" ? saved : "system";
}

export function saveThemePref(pref: ThemePref): void {
  writeJson("local", KEY, pref);
}

/** Resolves the preference and sets data-theme (the only switch the CSS tokens look at). */
export function applyTheme(pref: ThemePref): void {
  const dark = pref === "dark" || (pref === "system" && darkQuery().matches);
  const root = document.documentElement;
  root.dataset.theme = dark ? "dark" : "light";
  // Match the browser chrome to the page background.
  const paper = getComputedStyle(root).getPropertyValue("--paper").trim();
  document.querySelector('meta[name="theme-color"]')?.setAttribute("content", paper);
}

/** Re-applies "system" when the OS setting changes. Returns an unsubscribe function. */
export function watchSystemTheme(onChange: () => void): () => void {
  const query = darkQuery();
  query.addEventListener("change", onChange);
  return () => query.removeEventListener("change", onChange);
}
