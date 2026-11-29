import { lazy, Suspense, useEffect, useState } from "react";
import { Footer } from "./components/Footer";
import { NavBar } from "./components/NavBar";
import { useEligibility } from "./hooks/useEligibility";
import { useHashRoute } from "./hooks/useHashRoute";
import { useProfile } from "./hooks/useProfile";
import { useSchemeSearch } from "./hooks/useSchemeSearch";
import { useTheme } from "./hooks/useTheme";
import { LANGUAGES } from "./constants";
import { profileCompleteness } from "./lib/profile";
import { readJson, writeJson } from "./lib/storage";
import type { AnswerPatch } from "./lib/studentFields";
import type { Scheme } from "./services/api";
import type { Language, View } from "./types";
import { DashboardView } from "./views/DashboardView";
import { LandingView } from "./views/LandingView";
import { ProfileView } from "./views/ProfileView";
import { SchemeNotFoundView } from "./views/SchemeNotFoundView";
import { toMatchProfile } from "../shared/profile";
import { VERIFIED_SCHEMES } from "../shared/schemes.generated";
import { searchVerified } from "../shared/verifiedSearch";
import { DetailSkeleton } from "./components/ui/Skeleton";

// Scheme pages load on demand, so the first visit downloads only the landing, search and profile code.
const SchemeDetailView = lazy(() => import("./views/SchemeDetailView").then((m) => ({ default: m.SchemeDetailView })));
const VerifiedSchemeView = lazy(() => import("./views/VerifiedSchemeView").then((m) => ({ default: m.VerifiedSchemeView })));

function loadLanguage(): Language {
  const saved = readJson("local", "language");
  return LANGUAGES.find((l) => l === saved) ?? "English";
}

export default function App() {
  const { route, navigate } = useHashRoute();
  const { profile, updateProfile, student, updateStudent, confirmations, confirm, clearProfile } = useProfile();
  const [language, setLanguage] = useState<Language>(loadLanguage);
  const [searchQuery, setSearchQuery] = useState("");
  const [submittedQuery, setSubmittedQuery] = useState("");
  const search = useSchemeSearch();
  const eligibility = useEligibility();
  const theme = useTheme();

  useEffect(() => writeJson("local", "language", language), [language]);

  const view = route.view;
  const goTo = (next: View) => navigate({ view: next });
  const selectedScheme = view === "scheme-detail" ? (search.schemes.find((s) => s.id === route.schemeId) ?? null) : null;

  const answer = (patch: AnswerPatch) => {
    if (patch.profile) updateProfile(patch.profile);
    if (patch.student) updateStudent(patch.student);
  };

  const verifiedRecord = view === "verified-detail" ? (VERIFIED_SCHEMES.find((r) => r.id === route.schemeId) ?? null) : null;

  // Verified records come first. The AI search runs only when no verified record matches.
  const matchProfile = toMatchProfile(profile, student);
  const findVerified = (query: string) => searchVerified(VERIFIED_SCHEMES, query, matchProfile, confirmations);
  const verifiedHits = findVerified(submittedQuery);

  const runSearch = (query: string) => {
    setSubmittedQuery(query);
    if (findVerified(query).length === 0) search.search(query, profile);
  };
  const handleSearch = () => runSearch(searchQuery);
  const searchFromHome = (query: string) => {
    setSearchQuery(query);
    runSearch(query);
    goTo("dashboard");
  };

  // First visit to the dashboard runs a search. Empty results or an error don't re-trigger it
  // (that looped expensive calls); the user retries with Search / Try again.
  useEffect(() => {
    if (view === "dashboard" && !search.hasSearched && verifiedHits.length === 0) handleSearch();
    // eslint-disable-next-line react-hooks/exhaustive-deps -- run once per dashboard visit, not on every keystroke in the search box
  }, [view, search.hasSearched]);

  // Analyze whenever a scheme page is shown (click, Back/Forward) or the language changes,
  // since the explanation is generated in the chosen language.
  useEffect(() => {
    if (selectedScheme) eligibility.analyze(profile, selectedScheme, language);
    // eslint-disable-next-line react-hooks/exhaustive-deps -- re-analyse on a new scheme or language only, not on each profile edit
  }, [selectedScheme?.id, language]);

  const handleSelectScheme = (scheme: Scheme) => navigate({ view: "scheme-detail", schemeId: scheme.id });

  return (
    <div className="min-h-screen">
      <NavBar
        view={view}
        language={language}
        onLanguageChange={setLanguage}
        onNavigate={goTo}
        theme={theme.pref}
        onThemeChange={theme.setPref}
      />

      <main className="mx-auto max-w-4xl px-4 py-6 sm:py-10">
        <Suspense fallback={<DetailSkeleton />}>
          {view === "landing" && <LandingView key="landing" onSearch={searchFromHome} onStart={() => goTo("profile")} />}

          {view === "profile" && (
            <ProfileView
              key="profile"
              profile={profile}
              student={student}
              onChange={updateProfile}
              onAnswer={answer}
              onClear={clearProfile}
              onDone={() => goTo("dashboard")}
            />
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
              verified={verifiedHits}
              onSelectVerified={(id) => navigate({ view: "verified-detail", schemeId: id })}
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

          {verifiedRecord && (
            <VerifiedSchemeView
              key={`verified-${verifiedRecord.id}`}
              record={verifiedRecord}
              answers={{ profile, student }}
              confirmations={confirmations[verifiedRecord.id] ?? {}}
              language={language}
              onAnswer={answer}
              onConfirm={(conditionId, value) => confirm(verifiedRecord.id, conditionId, value)}
              onBack={() => goTo("dashboard")}
            />
          )}

          {((view === "scheme-detail" && !selectedScheme) || (view === "verified-detail" && !verifiedRecord)) && (
            <SchemeNotFoundView key="scheme-not-found" onBack={() => goTo("dashboard")} />
          )}
        </Suspense>
      </main>

      <Footer />
    </div>
  );
}
