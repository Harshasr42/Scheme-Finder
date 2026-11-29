import { useEffect, useState } from "react";
import { AnimatePresence } from "motion/react";
import { Footer } from "./components/Footer";
import { NavBar } from "./components/NavBar";
import { INITIAL_PROFILE } from "./constants";
import { useEligibility } from "./hooks/useEligibility";
import { useHashRoute } from "./hooks/useHashRoute";
import { useSchemeSearch } from "./hooks/useSchemeSearch";
import { profileCompleteness } from "./lib/profile";
import type { Scheme, UserProfile } from "./services/api";
import type { Language, View } from "./types";
import { DashboardView } from "./views/DashboardView";
import { LandingView } from "./views/LandingView";
import { ProfileView } from "./views/ProfileView";
import { SchemeDetailView } from "./views/SchemeDetailView";
import { SchemeNotFoundView } from "./views/SchemeNotFoundView";

export default function App() {
  const { route, navigate } = useHashRoute();
  const [profile, setProfile] = useState<UserProfile>(INITIAL_PROFILE);
  const [language, setLanguage] = useState<Language>("English");
  const [searchQuery, setSearchQuery] = useState("");
  const search = useSchemeSearch();
  const eligibility = useEligibility();

  const view = route.view;
  const goTo = (next: View) => navigate({ view: next });
  const selectedScheme =
    view === "scheme-detail" ? search.schemes.find((s) => s.id === route.schemeId) ?? null : null;

  const handleSearch = () => search.search(searchQuery, profile);

  // Initial search on dashboard load
  useEffect(() => {
    if (view === "dashboard" && search.schemes.length === 0) {
      handleSearch();
    }
  }, [view]);

  // Analyze whenever a scheme page is shown (click, Back/Forward) or the language changes,
  // since the explanation is generated in the chosen language.
  useEffect(() => {
    if (selectedScheme) eligibility.analyze(profile, selectedScheme, language);
  }, [selectedScheme?.id, language]);

  const handleSelectScheme = (scheme: Scheme) => navigate({ view: "scheme-detail", schemeId: scheme.id });

  const updateProfile = (updates: Partial<UserProfile>) => {
    setProfile((prev) => ({ ...prev, ...updates }));
  };

  return (
    <div className="min-h-screen bg-stone-50">
      <NavBar view={view} language={language} onLanguageChange={setLanguage} onNavigate={goTo} />

      <main className="max-w-4xl mx-auto px-4 py-8">
        <AnimatePresence mode="wait">
          {view === "landing" && <LandingView key="landing" onStart={() => goTo("profile")} />}

          {view === "profile" && (
            <ProfileView key="profile" profile={profile} onChange={updateProfile} onDone={() => goTo("dashboard")} />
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
              onEditProfile={() => goTo("profile")}
            />
          )}

          {view === "scheme-detail" && selectedScheme && (
            <SchemeDetailView
              key={`scheme-${selectedScheme.id}`}
              scheme={selectedScheme}
              grounded={search.grounded}
              profile={profile}
              language={language}
              check={eligibility}
              onBack={() => goTo("dashboard")}
              onRetry={() => eligibility.analyze(profile, selectedScheme, language)}
              onEditProfile={() => goTo("profile")}
            />
          )}

          {view === "scheme-detail" && !selectedScheme && (
            <SchemeNotFoundView key="scheme-not-found" onBack={() => goTo("dashboard")} />
          )}
        </AnimatePresence>
      </main>

      <Footer />
    </div>
  );
}
