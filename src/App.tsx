import { useEffect, useState } from "react";
import { AnimatePresence } from "motion/react";
import { Footer } from "./components/Footer";
import { NavBar } from "./components/NavBar";
import { INITIAL_PROFILE } from "./constants";
import { useEligibility } from "./hooks/useEligibility";
import { useSchemeSearch } from "./hooks/useSchemeSearch";
import { profileCompleteness } from "./lib/profile";
import type { Scheme, UserProfile } from "./services/api";
import type { Language, View } from "./types";
import { DashboardView } from "./views/DashboardView";
import { LandingView } from "./views/LandingView";
import { ProfileView } from "./views/ProfileView";
import { SchemeDetailView } from "./views/SchemeDetailView";

export default function App() {
  const [view, setView] = useState<View>("landing");
  const [profile, setProfile] = useState<UserProfile>(INITIAL_PROFILE);
  const [language, setLanguage] = useState<Language>("English");
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedScheme, setSelectedScheme] = useState<Scheme | null>(null);
  const search = useSchemeSearch();
  const eligibility = useEligibility();

  const handleSearch = () => search.search(searchQuery, profile);

  // Initial search on dashboard load
  useEffect(() => {
    if (view === "dashboard" && search.schemes.length === 0) {
      handleSearch();
    }
  }, [view]);

  const handleSelectScheme = (scheme: Scheme) => {
    setSelectedScheme(scheme);
    setView("scheme-detail");
    eligibility.analyze(profile, scheme, language);
  };

  // The explanation is generated in the chosen language, so an open analysis must be re-run.
  const changeLanguage = (next: Language) => {
    setLanguage(next);
    if (view === "scheme-detail" && selectedScheme) eligibility.analyze(profile, selectedScheme, next);
  };

  const updateProfile = (updates: Partial<UserProfile>) => {
    setProfile((prev) => ({ ...prev, ...updates }));
  };

  return (
    <div className="min-h-screen bg-stone-50">
      <NavBar view={view} language={language} onLanguageChange={changeLanguage} onNavigate={setView} />

      <main className="max-w-4xl mx-auto px-4 py-8">
        <AnimatePresence mode="wait">
          {view === "landing" && <LandingView key="landing" onStart={() => setView("profile")} />}

          {view === "profile" && (
            <ProfileView key="profile" profile={profile} onChange={updateProfile} onDone={() => setView("dashboard")} />
          )}

          {view === "dashboard" && (
            <DashboardView
              key="dashboard"
              completeness={profileCompleteness(profile)}
              query={searchQuery}
              onQueryChange={setSearchQuery}
              search={search}
              onSearch={handleSearch}
              onSelectScheme={handleSelectScheme}
              onEditProfile={() => setView("profile")}
            />
          )}

          {view === "scheme-detail" && selectedScheme && (
            <SchemeDetailView
              key="scheme-detail"
              scheme={selectedScheme}
              grounded={search.grounded}
              profile={profile}
              language={language}
              check={eligibility}
              onBack={() => setView("dashboard")}
              onRetry={() => handleSelectScheme(selectedScheme)}
              onEditProfile={() => setView("profile")}
            />
          )}
        </AnimatePresence>
      </main>

      <Footer />
    </div>
  );
}
