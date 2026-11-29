import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import { 
  Search, 
  User, 
  CheckCircle, 
  XCircle, 
  Info, 
  ChevronRight, 
  Filter, 
  LayoutDashboard, 
  BookOpen,
  ArrowRight,
  Loader2,
  FileText,
  AlertCircle,
  HelpCircle,
  MapPin,
  IndianRupee,
  Briefcase,
  GraduationCap
} from "lucide-react";
import { type UserProfile, type Scheme, type EligibilityResult, type Verdict, searchSchemes, analyzeEligibility } from "./services/api";
import { STATES, CATEGORIES, GENDERS, INITIAL_PROFILE, LANGUAGES } from "./constants";
import { parseNumberInput, profileCompleteness } from "./lib/profile";
import { describeProfile, missingProfileFields, NOT_PROVIDED } from "../shared/profile";
import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

type Language = (typeof LANGUAGES)[number];

function ErrorNotice({ title, message, onRetry }: { title: string; message: string; onRetry: () => void }) {
  return (
    <div role="alert" className="bg-red-50 border border-red-200 p-6 rounded-2xl text-center">
      <AlertCircle className="w-8 h-8 text-red-500 mx-auto mb-3" />
      <h3 className="font-bold text-red-900 mb-1">{title}</h3>
      <p className="text-sm text-red-700 mb-4">{message}</p>
      <button
        onClick={onRetry}
        className="bg-white border border-red-200 text-red-700 px-4 py-2 rounded-xl text-sm font-bold hover:bg-red-100 transition-colors"
      >
        Try again
      </button>
    </div>
  );
}

const MYSCHEME_SEARCH_URL = "https://www.myscheme.gov.in/search";

type SchemeLink = { href: string; label: string; applyLabel: string };

const MYSCHEME_LINK: SchemeLink = { href: MYSCHEME_SEARCH_URL, label: "Search on myscheme.gov.in", applyLabel: "Search on myscheme.gov.in" };

/**
 * Links for a scheme, most relevant first. The server only keeps http(s) links (and only .gov.in/.nic.in
 * when ungrounded). Ungrounded links are model guesses, so they're labelled unverified and paired with myscheme.gov.in.
 */
function schemeLinks(scheme: Scheme, grounded: boolean): SchemeLink[] {
  if (!scheme.officialLink) return [MYSCHEME_LINK];
  if (grounded) return [{ href: scheme.officialLink, label: "Official Portal", applyLabel: "Apply on Official Portal" }];
  const unverified = "Department website (unverified)";
  return [{ href: scheme.officialLink, label: unverified, applyLabel: unverified }, MYSCHEME_LINK];
}

const VERDICT_UI: Record<Verdict, { label: string; panel: string; badge: string; Icon: typeof CheckCircle }> = {
  likely_eligible: { label: "Likely Eligible", panel: "bg-emerald-50 border-emerald-200", badge: "bg-emerald-100 text-emerald-600", Icon: CheckCircle },
  needs_details: { label: "Need More Details", panel: "bg-amber-50 border-amber-200", badge: "bg-amber-100 text-amber-600", Icon: HelpCircle },
  likely_not_eligible: { label: "Likely Not Eligible", panel: "bg-red-50 border-red-200", badge: "bg-red-100 text-red-600", Icon: XCircle },
};

function OutdatedNotice() {
  return (
    <div role="status" className="bg-amber-50 border border-amber-200 text-amber-900 p-4 rounded-2xl flex items-start gap-3 text-sm">
      <AlertCircle className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
      <p>These results may be outdated. Please verify on the official government website before applying.</p>
    </div>
  );
}

export default function App() {
  const [view, setView] = useState<"landing" | "profile" | "dashboard" | "scheme-detail">("landing");
  const [profile, setProfile] = useState<UserProfile>(INITIAL_PROFILE);
  const [language, setLanguage] = useState<Language>("English");
  const [searchQuery, setSearchQuery] = useState("");
  const [schemes, setSchemes] = useState<Scheme[]>([]);
  const [selectedScheme, setSelectedScheme] = useState<Scheme | null>(null);
  const [eligibility, setEligibility] = useState<EligibilityResult | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [searchError, setSearchError] = useState<string | null>(null);
  const [resultsGrounded, setResultsGrounded] = useState(true);
  const [analysisError, setAnalysisError] = useState<string | null>(null);

  // Initial search on dashboard load
  useEffect(() => {
    if (view === "dashboard" && schemes.length === 0) {
      handleSearch();
    }
  }, [view]);

  const handleSearch = async () => {
    setIsLoading(true);
    setSearchError(null);
    const result = await searchSchemes({ query: searchQuery || "Top welfare schemes", profile });
    if (result.ok) {
      setSchemes(result.data.schemes);
      setResultsGrounded(result.data.grounded);
    } else {
      setSchemes([]);
      setSearchError(result.error.message);
    }
    setIsLoading(false);
  };

  const handleSelectScheme = async (scheme: Scheme) => {
    setSelectedScheme(scheme);
    setView("scheme-detail");
    setIsAnalyzing(true);
    setEligibility(null);
    setAnalysisError(null);
    const result = await analyzeEligibility({ profile, scheme, language });
    if (result.ok) {
      setEligibility(result.data);
    } else {
      setAnalysisError(result.error.message);
    }
    setIsAnalyzing(false);
  };

  const completeness = profileCompleteness(profile);

  const updateProfile = (updates: Partial<UserProfile>) => {
    setProfile(prev => ({ ...prev, ...updates }));
  };

  return (
    <div className="min-h-screen bg-stone-50">
      <nav className="sticky top-0 z-50 glass-card px-4 py-3 flex items-center justify-between">
        <div 
          className="flex items-center gap-2 cursor-pointer" 
          onClick={() => setView("landing")}
        >
          <div className="w-8 h-8 bg-emerald-600 rounded-lg flex items-center justify-center">
            <LayoutDashboard className="text-white w-5 h-5" />
          </div>
          <span className="font-display font-bold text-xl tracking-tight">YojanaSetu</span>
        </div>
        
        <div className="flex items-center gap-4">
          <select 
            value={language}
            onChange={(e) => setLanguage(e.target.value as Language)}
            className="text-xs bg-stone-100 border-none rounded-lg px-2 py-1 outline-none"
          >
            {LANGUAGES.map(l => <option key={l} value={l}>{l}</option>)}
          </select>
          {view !== "landing" && (
            <button 
              onClick={() => setView("profile")}
              className={cn(
                "p-2 rounded-full transition-colors",
                view === "profile" ? "bg-emerald-100 text-emerald-700" : "hover:bg-stone-100"
              )}
            >
              <User className="w-5 h-5" />
            </button>
          )}
          {view === "landing" ? (
            <button 
              onClick={() => setView("profile")}
              className="bg-emerald-600 text-white px-4 py-2 rounded-full font-medium hover:bg-emerald-700 transition-colors"
            >
              Get Started
            </button>
          ) : (
            <button 
              onClick={() => setView("dashboard")}
              className={cn(
                "p-2 rounded-full transition-colors",
                view === "dashboard" ? "bg-emerald-100 text-emerald-700" : "hover:bg-stone-100"
              )}
            >
              <Search className="w-5 h-5" />
            </button>
          )}
        </div>
      </nav>

      <main className="max-w-4xl mx-auto px-4 py-8">
        <AnimatePresence mode="wait">
          {view === "landing" && (
            <motion.div
              key="landing"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="text-center py-12"
            >
              <h1 className="text-5xl md:text-7xl font-display font-bold mb-6 leading-tight">
                Your Bridge to <span className="gradient-text">Welfare Benefits</span>
              </h1>
              <p className="text-xl text-stone-600 mb-10 max-w-2xl mx-auto">
                AI-powered platform that helps you discover, understand, and check your eligibility for thousands of Indian government schemes.
              </p>
              
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12">
                {[
                  { icon: Search, title: "Smart Discovery", desc: "Find schemes tailored to your profile automatically." },
                  { icon: CheckCircle, title: "AI Eligibility", desc: "Instantly check if you qualify with high accuracy." },
                  { icon: FileText, title: "Document Guide", desc: "Get a personalized checklist for applications." }
                ].map((item, i) => (
                  <div key={i} className="bg-white p-6 rounded-2xl shadow-sm border border-stone-100">
                    <div className="w-12 h-12 bg-emerald-50 text-emerald-600 rounded-xl flex items-center justify-center mx-auto mb-4">
                      <item.icon className="w-6 h-6" />
                    </div>
                    <h3 className="font-bold mb-2">{item.title}</h3>
                    <p className="text-sm text-stone-500">{item.desc}</p>
                  </div>
                ))}
              </div>

              <button 
                onClick={() => setView("profile")}
                className="bg-emerald-600 text-white px-8 py-4 rounded-full text-lg font-bold hover:bg-emerald-700 transition-all shadow-lg hover:shadow-emerald-200 flex items-center gap-2 mx-auto"
              >
                Start Your Profile <ArrowRight className="w-5 h-5" />
              </button>
            </motion.div>
          )}

          {view === "profile" && (
            <motion.div
              key="profile"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className="bg-white rounded-3xl p-8 shadow-sm border border-stone-100"
            >
              <div className="flex items-center gap-3 mb-4">
                <div className="w-10 h-10 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center">
                  <User className="w-6 h-6" />
                </div>
                <div className="flex-1">
                  <div className="flex justify-between items-end mb-1">
                    <h2 className="text-2xl font-display font-bold">Your Profile</h2>
                    <span className="text-xs font-bold text-emerald-600 bg-emerald-50 px-2 py-1 rounded-md">
                      {completeness}% Complete
                    </span>
                  </div>
                  <div className="h-1.5 w-full bg-stone-100 rounded-full overflow-hidden">
                    <motion.div 
                      initial={{ width: 0 }}
                      animate={{ width: `${completeness}%` }}
                      className="h-full bg-emerald-500"
                    />
                  </div>
                </div>
              </div>
              <p className="text-stone-500 text-sm mb-8">Complete your profile for 100% accurate scheme matching</p>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-4">
                  <label className="block">
                    <span className="text-sm font-medium text-stone-700 flex items-center gap-2">
                      <User className="w-4 h-4" /> Age
                    </span>
                    <input 
                      type="number" 
                      value={profile.age ?? ""}
                      onChange={(e) => updateProfile({ age: parseNumberInput(e.target.value) })}
                      className="mt-1 block w-full rounded-xl border-stone-200 bg-stone-50 px-4 py-2 focus:border-emerald-500 focus:ring-emerald-500"
                    />
                  </label>

                  <label className="block">
                    <span className="text-sm font-medium text-stone-700 flex items-center gap-2">
                      <User className="w-4 h-4" /> Gender
                    </span>
                    <select
                      value={profile.gender}
                      onChange={(e) => updateProfile({ gender: e.target.value as UserProfile["gender"] })}
                      className="mt-1 block w-full rounded-xl border-stone-200 bg-stone-50 px-4 py-2"
                    >
                      <option value="" disabled>Select gender</option>
                      {GENDERS.map(g => <option key={g} value={g}>{g}</option>)}
                    </select>
                  </label>

                  <label className="block">
                    <span className="text-sm font-medium text-stone-700 flex items-center gap-2">
                      <MapPin className="w-4 h-4" /> State
                    </span>
                    <select 
                      value={profile.state}
                      onChange={(e) => updateProfile({ state: e.target.value as UserProfile["state"] })}
                      className="mt-1 block w-full rounded-xl border-stone-200 bg-stone-50 px-4 py-2"
                    >
                      {STATES.map(s => <option key={s} value={s}>{s}</option>)}
                    </select>
                  </label>

                  <label className="block">
                    <span className="text-sm font-medium text-stone-700 flex items-center gap-2">
                      <IndianRupee className="w-4 h-4" /> Annual Income (₹)
                    </span>
                    <input 
                      type="number" 
                      value={profile.annualIncome ?? ""}
                      onChange={(e) => updateProfile({ annualIncome: parseNumberInput(e.target.value) })}
                      className="mt-1 block w-full rounded-xl border-stone-200 bg-stone-50 px-4 py-2"
                    />
                  </label>
                </div>

                <div className="space-y-4">
                  <label className="block">
                    <span className="text-sm font-medium text-stone-700 flex items-center gap-2">
                      <Filter className="w-4 h-4" /> Category
                    </span>
                    <select 
                      value={profile.category}
                      onChange={(e) => updateProfile({ category: e.target.value as UserProfile["category"] })}
                      className="mt-1 block w-full rounded-xl border-stone-200 bg-stone-50 px-4 py-2"
                    >
                      {CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
                    </select>
                  </label>

                  <label className="block">
                    <span className="text-sm font-medium text-stone-700 flex items-center gap-2">
                      <Briefcase className="w-4 h-4" /> Occupation
                    </span>
                    <input 
                      type="text" 
                      value={profile.occupation}
                      onChange={(e) => updateProfile({ occupation: e.target.value })}
                      className="mt-1 block w-full rounded-xl border-stone-200 bg-stone-50 px-4 py-2"
                    />
                  </label>

                  <div className="grid grid-cols-2 gap-4 pt-2">
                    {[
                      { key: "isStudent", label: "Student", icon: GraduationCap },
                      { key: "isFarmer", label: "Farmer", icon: AlertCircle },
                      { key: "isPWD", label: "PWD", icon: HelpCircle },
                      { key: "isBPL", label: "BPL Card", icon: FileText }
                    ].map((item) => (
                      <button
                        key={item.key}
                        onClick={() => updateProfile({ [item.key]: !profile[item.key as keyof UserProfile] })}
                        className={cn(
                          "flex items-center gap-2 px-4 py-2 rounded-xl border transition-all text-sm",
                          profile[item.key as keyof UserProfile] 
                            ? "bg-emerald-50 border-emerald-200 text-emerald-700" 
                            : "bg-stone-50 border-stone-200 text-stone-600"
                        )}
                      >
                        <item.icon className="w-4 h-4" />
                        {item.label}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              <div className="mt-10 flex justify-end">
                <button 
                  onClick={() => setView("dashboard")}
                  className="bg-emerald-600 text-white px-8 py-3 rounded-xl font-bold hover:bg-emerald-700 transition-all flex items-center gap-2"
                >
                  Find Schemes <ArrowRight className="w-5 h-5" />
                </button>
              </div>
            </motion.div>
          )}

          {view === "dashboard" && (
            <motion.div
              key="dashboard"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="space-y-6"
            >
              {completeness < 100 && (
                <div 
                  onClick={() => setView("profile")}
                  className="bg-emerald-50 border border-emerald-100 p-4 rounded-2xl flex items-center justify-between cursor-pointer hover:bg-emerald-100 transition-colors"
                >
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 bg-emerald-600 text-white rounded-full flex items-center justify-center">
                      <User className="w-4 h-4" />
                    </div>
                    <div>
                      <p className="text-sm font-bold text-emerald-900">Complete your profile</p>
                      <p className="text-xs text-emerald-700">Get better scheme matches by adding more details.</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="text-xs font-bold text-emerald-700">
                      {completeness}%
                    </span>
                    <div className="h-1.5 w-20 bg-emerald-200 rounded-full overflow-hidden">
                      <div 
                        className="h-full bg-emerald-600" 
                        style={{ width: `${completeness}%` }} 
                      />
                    </div>
                  </div>
                </div>
              )}

              <div className="flex flex-col md:flex-row gap-4">
                <div className="relative flex-1">
                  <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-stone-400 w-5 h-5" />
                  <input 
                    type="text" 
                    placeholder="Search schemes (e.g. Scholarship, Agriculture...)"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
                    className="w-full pl-12 pr-4 py-4 rounded-2xl border-stone-200 bg-white shadow-sm focus:ring-2 focus:ring-emerald-500 outline-none"
                  />
                </div>
                <button 
                  onClick={handleSearch}
                  disabled={isLoading}
                  className="bg-emerald-600 text-white px-8 py-4 rounded-2xl font-bold hover:bg-emerald-700 transition-all flex items-center justify-center gap-2 disabled:opacity-50"
                >
                  {isLoading ? <Loader2 className="w-5 h-5 animate-spin" /> : <Search className="w-5 h-5" />}
                  Search
                </button>
              </div>

              {!isLoading && !searchError && schemes.length > 0 && !resultsGrounded && <OutdatedNotice />}

              <div className="grid grid-cols-1 gap-4">
                {isLoading ? (
                  Array.from({ length: 3 }).map((_, i) => (
                    <div key={i} className="bg-white p-6 rounded-2xl border border-stone-100 animate-pulse">
                      <div className="h-6 w-1/3 bg-stone-100 rounded mb-4" />
                      <div className="h-4 w-2/3 bg-stone-50 rounded mb-2" />
                      <div className="h-4 w-1/2 bg-stone-50 rounded" />
                    </div>
                  ))
                ) : searchError ? (
                  <ErrorNotice title="Couldn't load schemes" message={searchError} onRetry={handleSearch} />
                ) : schemes.length > 0 ? (
                  schemes.map((scheme) => (
                    <motion.div
                      key={scheme.id}
                      layoutId={scheme.id}
                      onClick={() => handleSelectScheme(scheme)}
                      className="bg-white p-6 rounded-2xl border border-stone-100 hover:border-emerald-200 hover:shadow-md transition-all cursor-pointer group"
                    >
                      <div className="flex justify-between items-start mb-3">
                        <div>
                          <span className="text-xs font-bold uppercase tracking-wider text-emerald-600 bg-emerald-50 px-2 py-1 rounded-md mb-2 inline-block">
                            {scheme.ministry}
                          </span>
                          <h3 className="text-xl font-bold group-hover:text-emerald-700 transition-colors">{scheme.name}</h3>
                        </div>
                        <ChevronRight className="text-stone-300 group-hover:text-emerald-500 transition-colors" />
                      </div>
                      <p className="text-stone-600 line-clamp-2 text-sm mb-4">{scheme.description}</p>
                      <div className="flex flex-wrap gap-2">
                        <span className="text-xs bg-stone-100 text-stone-600 px-3 py-1 rounded-full">{scheme.level}</span>
                        <span className="text-xs bg-stone-100 text-stone-600 px-3 py-1 rounded-full">{scheme.category}</span>
                      </div>
                    </motion.div>
                  ))
                ) : (
                  <div className="text-center py-12 bg-white rounded-3xl border border-dashed border-stone-200">
                    <HelpCircle className="w-12 h-12 text-stone-300 mx-auto mb-4" />
                    <h3 className="text-lg font-bold text-stone-600">No schemes found</h3>
                    <p className="text-stone-400">Try searching for something else or update your profile.</p>
                  </div>
                )}
              </div>
            </motion.div>
          )}

          {view === "scheme-detail" && selectedScheme && (
            <motion.div
              key="scheme-detail"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="space-y-6"
            >
              <button 
                onClick={() => setView("dashboard")}
                className="flex items-center gap-2 text-stone-500 hover:text-emerald-600 transition-colors"
              >
                <ArrowRight className="w-4 h-4 rotate-180" /> Back to Dashboard
              </button>

              {!resultsGrounded && <OutdatedNotice />}

              <div className="bg-white rounded-3xl p-8 shadow-sm border border-stone-100">
                <div className="mb-8">
                  <div className="flex justify-between items-start">
                    <div>
                      <span className="text-xs font-bold uppercase tracking-wider text-emerald-600 bg-emerald-50 px-2 py-1 rounded-md mb-2 inline-block">
                        {selectedScheme.ministry}
                      </span>
                      <h1 className="text-3xl font-display font-bold mb-4">{selectedScheme.name}</h1>
                    </div>
                    <div className="flex flex-col items-end gap-1 shrink-0">
                      {schemeLinks(selectedScheme, resultsGrounded).map((link) => (
                        <a
                          key={link.href}
                          href={link.href}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-emerald-600 hover:underline text-sm flex items-center gap-1"
                        >
                          {link.label} <ArrowRight className="w-3 h-3" />
                        </a>
                      ))}
                    </div>
                  </div>
                  <p className="text-stone-600 text-lg leading-relaxed">{selectedScheme.description}</p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                  <div className="space-y-6">
                    <section className="bg-blue-50/50 p-6 rounded-3xl border border-blue-100">
                      <h3 className="font-bold flex items-center gap-2 mb-3 text-blue-800">
                        <HelpCircle className="w-5 h-5" /> Simplified Explanation ({language})
                      </h3>
                      {isAnalyzing ? (
                        <div className="space-y-2">
                          <div className="h-4 w-full bg-blue-100 rounded animate-pulse" />
                          <div className="h-4 w-5/6 bg-blue-100 rounded animate-pulse" />
                        </div>
                      ) : (
                        <p className="text-blue-900 text-sm leading-relaxed font-medium">
                          {eligibility?.simplifiedExplanation || (analysisError ? "Explanation unavailable. Retry the analysis." : "Analysis in progress...")}
                        </p>
                      )}
                    </section>

                    <section>
                      <h3 className="font-bold flex items-center gap-2 mb-3">
                        <CheckCircle className="w-5 h-5 text-emerald-600" /> Benefits
                      </h3>
                      <p className="text-stone-600 bg-stone-50 p-4 rounded-2xl text-sm italic">
                        {selectedScheme.benefits}
                      </p>
                    </section>

                    <section>
                      <h3 className="font-bold flex items-center gap-2 mb-3">
                        <Info className="w-5 h-5 text-blue-600" /> Eligibility Criteria
                      </h3>
                      <ul className="space-y-2">
                        {selectedScheme.eligibilityCriteria.map((c, i) => (
                          <li key={i} className="flex items-start gap-2 text-sm text-stone-600">
                            <div className="w-1.5 h-1.5 rounded-full bg-stone-300 mt-1.5 shrink-0" />
                            {c}
                          </li>
                        ))}
                      </ul>
                    </section>
                  </div>

                  <div className="space-y-6">
                    <div className={cn(
                      "p-6 rounded-3xl border transition-all",
                      isAnalyzing || !eligibility ? "bg-stone-50 border-stone-200" :
                      VERDICT_UI[eligibility.verdict].panel
                    )}>
                      <h3 className="font-bold mb-4 flex items-center justify-between">
                        AI Eligibility Analysis
                        {isAnalyzing && <Loader2 className="w-4 h-4 animate-spin text-stone-400" />}
                      </h3>

                      {isAnalyzing ? (
                        <div className="space-y-3">
                          <div className="h-4 w-full bg-stone-200 rounded animate-pulse" />
                          <div className="h-4 w-3/4 bg-stone-200 rounded animate-pulse" />
                        </div>
                      ) : eligibility ? (
                        <div className="space-y-4">
                          {(() => {
                            const { label, badge, Icon } = VERDICT_UI[eligibility.verdict];
                            return (
                              <div className="flex items-center gap-3">
                                <div className={cn("w-12 h-12 rounded-full flex items-center justify-center shrink-0", badge)}>
                                  <Icon className="w-7 h-7" />
                                </div>
                                <p className="font-bold text-lg">{label}</p>
                              </div>
                            );
                          })()}
                          
                          <p className="text-sm text-stone-700 leading-relaxed">
                            {eligibility.reasoning}
                          </p>

                          {eligibility.verdict === "needs_details" && missingProfileFields(profile).length > 0 && (
                            <div className="bg-white p-4 rounded-xl border border-amber-200">
                              <p className="text-sm font-bold text-amber-900 mb-2">Add these details for a clearer answer:</p>
                              <ul className="flex flex-wrap gap-2 mb-3">
                                {missingProfileFields(profile).map((field) => (
                                  <li key={field} className="text-xs bg-amber-50 text-amber-800 border border-amber-200 px-2 py-1 rounded-md">{field}</li>
                                ))}
                              </ul>
                              <button
                                onClick={() => setView("profile")}
                                className="bg-amber-600 text-white px-4 py-2 rounded-xl text-sm font-bold hover:bg-amber-700 transition-colors flex items-center gap-2"
                              >
                                Complete your profile <ArrowRight className="w-4 h-4" />
                              </button>
                            </div>
                          )}

                          {eligibility.missingRequirements.length > 0 && (
                            <div className="bg-white/50 p-3 rounded-xl">
                              <p className="text-xs font-bold text-stone-500 uppercase mb-2">Needs Verification</p>
                              <ul className="space-y-1">
                                {eligibility.missingRequirements.map((m, i) => (
                                  <li key={i} className="text-xs text-stone-600 flex items-center gap-2">
                                    <AlertCircle className="w-3 h-3 text-amber-500" /> {m}
                                  </li>
                                ))}
                              </ul>
                            </div>
                          )}

                          <div className="bg-white/50 p-3 rounded-xl">
                            <p className="text-xs font-bold text-stone-500 uppercase mb-2">Based on your details</p>
                            <dl className="grid grid-cols-2 gap-x-4 gap-y-1 text-xs">
                              {describeProfile(profile).map(([label, value]) => (
                                <div key={label} className="contents">
                                  <dt className="text-stone-500">{label}</dt>
                                  <dd className={value === NOT_PROVIDED ? "text-amber-700 italic" : "text-stone-700"}>{value}</dd>
                                </div>
                              ))}
                            </dl>
                          </div>
                        </div>
                      ) : analysisError ? (
                        <ErrorNotice
                          title="Couldn't check eligibility"
                          message={analysisError}
                          onRetry={() => handleSelectScheme(selectedScheme)}
                        />
                      ) : null}
                    </div>

                    {!isAnalyzing && eligibility && eligibility.verdict !== "likely_not_eligible" && (
                      <section className="bg-white p-6 rounded-3xl border border-stone-100 shadow-sm">
                        <h3 className="font-bold flex items-center gap-2 mb-4">
                          <FileText className="w-5 h-5 text-emerald-600" /> Document Checklist
                        </h3>
                        <p className="text-xs text-stone-500 mb-4">Based on scheme criteria, you will likely need:</p>
                        <ul className="space-y-3">
                          {eligibility.documentChecklist.map((doc, i) => (
                            <li key={i} className="flex items-center gap-3 text-sm text-stone-700">
                              <div className="w-5 h-5 rounded border border-stone-200 flex items-center justify-center shrink-0">
                                <CheckCircle className="w-3 h-3 text-emerald-500 opacity-50" />
                              </div>
                              {doc}
                            </li>
                          ))}
                        </ul>
                        <div className="mt-6 space-y-2">
                          {schemeLinks(selectedScheme, resultsGrounded).map((link, i) => (
                            <a
                              key={link.href}
                              href={link.href}
                              target="_blank"
                              rel="noopener noreferrer"
                              className={cn(
                                "w-full py-3 rounded-xl font-bold transition-all flex items-center justify-center gap-2",
                                i === 0
                                  ? "bg-emerald-600 text-white hover:bg-emerald-700"
                                  : "border border-emerald-200 text-emerald-700 hover:bg-emerald-50"
                              )}
                            >
                              {link.applyLabel} <ArrowRight className="w-4 h-4" />
                            </a>
                          ))}
                        </div>
                      </section>
                    )}
                  </div>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      <footer className="bg-stone-100 border-t border-stone-200 py-12 mt-12">
        <div className="max-w-4xl mx-auto px-4 text-center">
          <div className="flex items-center justify-center gap-2 mb-4">
            <div className="w-6 h-6 bg-emerald-600 rounded flex items-center justify-center">
              <LayoutDashboard className="text-white w-4 h-4" />
            </div>
            <span className="font-display font-bold text-lg">YojanaSetu</span>
          </div>
          <p className="text-stone-500 text-sm mb-6">
            Bridging the gap between government policies and citizens through AI.
          </p>
          <div className="flex justify-center gap-8 text-stone-400 text-xs uppercase tracking-widest font-bold">
            <a href="#" className="hover:text-emerald-600">Schemes</a>
            <a href="#" className="hover:text-emerald-600">About</a>
            <a href="#" className="hover:text-emerald-600">Contact</a>
            <a href="#" className="hover:text-emerald-600">Privacy</a>
          </div>
        </div>
      </footer>
    </div>
  );
}
