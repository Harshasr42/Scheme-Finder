import { LayoutDashboard, Search, User } from "lucide-react";
import { LANGUAGES } from "../constants";
import { cn } from "../lib/cn";
import type { Language, View } from "../types";

type Props = {
  view: View;
  language: Language;
  onLanguageChange: (language: Language) => void;
  onNavigate: (view: View) => void;
};

export function NavBar({ view, language, onLanguageChange, onNavigate }: Props) {
  return (
    <nav className="sticky top-0 z-50 glass-card px-4 py-3 flex items-center justify-between">
      <div className="flex items-center gap-2 cursor-pointer" onClick={() => onNavigate("landing")}>
        <div className="w-8 h-8 bg-emerald-600 rounded-lg flex items-center justify-center">
          <LayoutDashboard className="text-white w-5 h-5" />
        </div>
        <span className="font-display font-bold text-xl tracking-tight">YojanaSetu</span>
      </div>

      <div className="flex items-center gap-4">
        <select
          value={language}
          onChange={(e) => onLanguageChange(e.target.value as Language)}
          className="text-xs bg-stone-100 border-none rounded-lg px-2 py-1 outline-none"
        >
          {LANGUAGES.map((l) => <option key={l} value={l}>{l}</option>)}
        </select>
        {view !== "landing" && (
          <button
            onClick={() => onNavigate("profile")}
            className={cn("p-2 rounded-full transition-colors", view === "profile" ? "bg-emerald-100 text-emerald-700" : "hover:bg-stone-100")}
          >
            <User className="w-5 h-5" />
          </button>
        )}
        {view === "landing" ? (
          <button
            onClick={() => onNavigate("profile")}
            className="bg-emerald-600 text-white px-4 py-2 rounded-full font-medium hover:bg-emerald-700 transition-colors"
          >
            Get Started
          </button>
        ) : (
          <button
            onClick={() => onNavigate("dashboard")}
            className={cn("p-2 rounded-full transition-colors", view === "dashboard" ? "bg-emerald-100 text-emerald-700" : "hover:bg-stone-100")}
          >
            <Search className="w-5 h-5" />
          </button>
        )}
      </div>
    </nav>
  );
}
