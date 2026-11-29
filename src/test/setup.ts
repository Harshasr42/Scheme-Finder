import "@testing-library/jest-dom/vitest";
import { cleanup } from "@testing-library/react";
import { afterEach } from "vitest";

// Shared by all tests. UI test files opt into jsdom with `// @vitest-environment jsdom`.
if (typeof window !== "undefined") {
  // jsdom doesn't implement these; the app uses them for the theme and route changes.
  window.matchMedia ??= ((query: string) => ({
    matches: false,
    media: query,
    onchange: null,
    addEventListener: () => {},
    removeEventListener: () => {},
    addListener: () => {},
    removeListener: () => {},
    dispatchEvent: () => false,
  })) as typeof window.matchMedia;
  window.scrollTo = () => {};

  afterEach(() => {
    cleanup();
    localStorage.clear();
    sessionStorage.clear(); // the API client caches responses here
    window.location.hash = "";
  });
}
