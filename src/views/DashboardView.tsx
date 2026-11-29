import { motion } from "motion/react";
import { ChevronRight, HelpCircle, Loader2, Search, ShieldCheck, User } from "lucide-react";
import type { VerifiedHit } from "../../shared/verifiedSearch";
import { formatDate } from "../lib/dates";
import { VERDICT_UI } from "../lib/verdict";
import { cn } from "../lib/cn";
import { ErrorNotice } from "../components/ErrorNotice";
import { NotVerifiedNotice } from "../components/NotVerifiedNotice";
import { OutdatedNotice } from "../components/OutdatedNotice";
import { SearchProgress } from "../components/SearchProgress";
import type { SchemeSearch } from "../hooks/useSchemeSearch";
import type { Scheme } from "../services/api";

type Props = {
  completeness: number;
  query: string;
  onQueryChange: (query: string) => void;
  search: SchemeSearch;
  onSearch: () => void;
  onSelectScheme: (scheme: Scheme) => void;
  /** Verified records matching the last search. When any match, AI results aren't shown. */
  verified: VerifiedHit[];
  onSelectVerified: (id: string) => void;
  onEditProfile: () => void;
};

export function DashboardView({ completeness, query, onQueryChange, search, onSearch, onSelectScheme, verified, onSelectVerified, onEditProfile }: Props) {
  const { schemes, isLoading, error, grounded } = search;
  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="space-y-6">
      {completeness < 100 && (
        <div
          onClick={onEditProfile}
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
            <span className="text-xs font-bold text-emerald-700">{completeness}%</span>
            <div className="h-1.5 w-20 bg-emerald-200 rounded-full overflow-hidden">
              <div className="h-full bg-emerald-600" style={{ width: `${completeness}%` }} />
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
            value={query}
            onChange={(e) => onQueryChange(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && onSearch()}
            className="w-full pl-12 pr-4 py-4 rounded-2xl border-stone-200 bg-white shadow-sm focus:ring-2 focus:ring-emerald-500 outline-none"
          />
        </div>
        <button
          onClick={onSearch}
          disabled={isLoading}
          className="bg-emerald-600 text-white px-8 py-4 rounded-2xl font-bold hover:bg-emerald-700 transition-all flex items-center justify-center gap-2 disabled:opacity-50"
        >
          {isLoading ? <Loader2 className="w-5 h-5 animate-spin" /> : <Search className="w-5 h-5" />}
          {isLoading ? "Searching…" : "Search"}
        </button>
      </div>

      {verified.length > 0 ? (
        <VerifiedResults hits={verified} onSelect={onSelectVerified} />
      ) : (
        <>
      {isLoading && <SearchProgress />}

      {!isLoading && !error && schemes.length > 0 && <NotVerifiedNotice />}
      {!isLoading && !error && schemes.length > 0 && !grounded && <OutdatedNotice />}

      <div className="grid grid-cols-1 gap-4">
        {isLoading ? (
          Array.from({ length: 3 }).map((_, i) => (
            <div key={i} aria-hidden className="bg-white p-6 rounded-2xl border border-stone-100 animate-pulse">
              <div className="h-6 w-1/3 bg-stone-100 rounded mb-4" />
              <div className="h-4 w-2/3 bg-stone-50 rounded mb-2" />
              <div className="h-4 w-1/2 bg-stone-50 rounded" />
            </div>
          ))
        ) : error ? (
          <ErrorNotice title="Couldn't load schemes" message={error} onRetry={onSearch} />
        ) : schemes.length > 0 ? (
          schemes.map((scheme) => (
            <motion.div
              key={scheme.id}
              layoutId={scheme.id}
              onClick={() => onSelectScheme(scheme)}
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
                <span className="text-xs bg-amber-50 text-amber-800 border border-amber-200 px-3 py-1 rounded-full">Not verified</span>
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
        </>
      )}
    </motion.div>
  );
}

function VerifiedResults({ hits, onSelect }: { hits: VerifiedHit[]; onSelect: (id: string) => void }) {
  return (
    <section aria-labelledby="verified-results" className="space-y-3">
      <h2 id="verified-results" className="text-sm font-bold text-stone-600 flex items-center gap-2">
        <ShieldCheck className="w-4 h-4 text-emerald-600" aria-hidden /> Verified schemes, checked against official sources
      </h2>
      <ul className="grid grid-cols-1 gap-4">
        {hits.map(({ record, verdict }) => (
          <li key={record.id}>
            <button
              type="button"
              onClick={() => onSelect(record.id)}
              className="w-full text-left bg-white p-6 rounded-2xl border border-stone-100 hover:border-emerald-200 hover:shadow-md transition-all group"
            >
              <div className="flex justify-between items-start gap-3 mb-2">
                <h3 className="text-xl font-bold group-hover:text-emerald-700 transition-colors">{record.name}</h3>
                <ChevronRight className="text-stone-300 group-hover:text-emerald-500 shrink-0" aria-hidden />
              </div>
              <div className="flex flex-wrap gap-2 text-xs">
                <span className={cn("px-3 py-1 rounded-full font-medium", VERDICT_UI[verdict].badge)}>{VERDICT_UI[verdict].label}</span>
                <span className="bg-emerald-50 text-emerald-800 border border-emerald-200 px-3 py-1 rounded-full">
                  Source: {record.portal === "other" ? "official page" : record.portal}, verified {formatDate(record.last_verified)}
                </span>
                <span className="bg-stone-100 text-stone-600 px-3 py-1 rounded-full">{record.level === "central" ? "Central" : record.state}</span>
              </div>
            </button>
          </li>
        ))}
      </ul>
    </section>
  );
}
