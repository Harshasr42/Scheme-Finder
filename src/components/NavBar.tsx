import { Search, User } from "lucide-react";
import { LANGUAGES } from "../constants";
import { cn } from "../lib/cn";
import type { ThemePref } from "../lib/theme";
import type { Language, View } from "../types";
import { Logo } from "./Logo";
import { ThemeToggle } from "./ThemeToggle";
import { buttonStyles } from "./ui/Button";

type Props = {
  view: View;
  language: Language;
  onLanguageChange: (language: Language) => void;
  onNavigate: (view: View) => void;
  theme: ThemePref;
  onThemeChange: (pref: ThemePref) => void;
};

const iconLink = (active: boolean) =>
  cn(
    "inline-flex size-11 items-center justify-center rounded-control transition-colors",
    active ? "bg-brand-soft text-brand-soft-ink" : "text-ink-muted hover:bg-surface-sunk hover:text-ink",
  );

export function NavBar({ view, language, onLanguageChange, onNavigate, theme, onThemeChange }: Props) {
  return (
    <header className="sticky top-0 z-50 border-b border-line bg-paper/90 backdrop-blur">
      <nav className="mx-auto flex max-w-4xl items-center justify-between gap-2 px-4 py-2" aria-label="Main">
        <a href="#/" className="rounded-control" aria-label="YojanaSetu home">
          <Logo compact={view !== "landing"} />
        </a>

        <div className="flex items-center gap-1">
          <label className="sr-only" htmlFor="language">
            Language
          </label>
          <select
            id="language"
            value={language}
            onChange={(e) => onLanguageChange(e.target.value as Language)}
            className="min-h-11 w-28 rounded-control border border-line bg-surface px-2 text-sm text-ink"
          >
            {LANGUAGES.map((l) => (
              <option key={l} value={l}>
                {l}
              </option>
            ))}
          </select>
          <ThemeToggle pref={theme} onChange={onThemeChange} />
          {view === "landing" ? (
            <button
              type="button"
              onClick={() => onNavigate("profile")}
              className={buttonStyles("primary", "sm", "ml-1 hidden sm:inline-flex")}
            >
              Get started
            </button>
          ) : (
            <>
              <a
                href="#/schemes"
                className={iconLink(view === "dashboard")}
                aria-label="Search schemes"
                aria-current={view === "dashboard" ? "page" : undefined}
              >
                <Search className="size-5" aria-hidden />
              </a>
              <a
                href="#/profile"
                className={iconLink(view === "profile")}
                aria-label="Your details"
                aria-current={view === "profile" ? "page" : undefined}
              >
                <User className="size-5" aria-hidden />
              </a>
            </>
          )}
        </div>
      </nav>
    </header>
  );
}
