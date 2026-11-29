import { ChevronRight, Search, SearchX, ShieldCheck, UserRound } from "lucide-react";
import type { VerifiedHit } from "../../shared/verifiedSearch";
import { formatDate } from "../lib/dates";
import { NotVerifiedNotice } from "../components/NotVerifiedNotice";
import { OutdatedNotice } from "../components/OutdatedNotice";
import { SearchProgress } from "../components/SearchProgress";
import { VerdictBadge } from "../components/VerdictBadge";
import { Badge } from "../components/ui/Badge";
import { Button } from "../components/ui/Button";
import { Input } from "../components/ui/Field";
import { SchemeCardSkeleton } from "../components/ui/Skeleton";
import { EmptyState, ErrorState } from "../components/ui/States";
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

// A whole result row is one link-like button; the chevron says it opens.
const rowStyles =
  "group flex w-full items-start gap-3 rounded-panel border border-line bg-surface p-4 text-left transition-colors hover:border-line-strong hover:bg-surface-sunk/40 sm:p-5";

export function DashboardView({
  completeness,
  query,
  onQueryChange,
  search,
  onSearch,
  onSelectScheme,
  verified,
  onSelectVerified,
  onEditProfile,
}: Props) {
  const { schemes, isLoading, error, grounded } = search;
  return (
    <div className="space-y-6">
      <header className="space-y-4">
        <h1 className="text-2xl">Scholarships</h1>
        <form
          role="search"
          className="flex flex-col gap-2 sm:flex-row"
          onSubmit={(e) => {
            e.preventDefault();
            onSearch();
          }}
        >
          <label htmlFor="scheme-search" className="sr-only">
            Search scholarships
          </label>
          <Input
            id="scheme-search"
            type="search"
            value={query}
            onChange={(e) => onQueryChange(e.target.value)}
            placeholder="e.g. post matric, disability, Karnataka"
            className="sm:flex-1"
          />
          <Button type="submit" disabled={isLoading}>
            <Search aria-hidden /> {isLoading ? "Searching…" : "Search"}
          </Button>
        </form>
      </header>

      {completeness < 100 && (
        <button type="button" onClick={onEditProfile} className={rowStyles}>
          <UserRound className="mt-0.5 size-5 shrink-0 text-brand" aria-hidden />
          <span className="min-w-0 flex-1">
            <span className="block font-semibold">Add your details for clearer answers</span>
            <span className="block text-sm text-ink-muted">{completeness}% of the basic details answered.</span>
          </span>
          <ChevronRight className="mt-0.5 size-5 shrink-0 text-ink-faint group-hover:text-ink" aria-hidden />
        </button>
      )}

      {verified.length > 0 ? (
        <VerifiedResults hits={verified} onSelect={onSelectVerified} />
      ) : isLoading ? (
        <div className="space-y-3">
          <SearchProgress />
          {Array.from({ length: 3 }, (_, i) => (
            <SchemeCardSkeleton key={i} />
          ))}
        </div>
      ) : error ? (
        <ErrorState title="Couldn't load schemes" message={error} onRetry={onSearch} />
      ) : schemes.length > 0 ? (
        <section aria-labelledby="ai-results" className="space-y-3">
          <h2 id="ai-results" className="sr-only">
            Search results, not verified
          </h2>
          <NotVerifiedNotice />
          {!grounded && <OutdatedNotice />}
          <ul className="space-y-3">
            {schemes.map((scheme) => (
              <li key={scheme.id}>
                <button type="button" onClick={() => onSelectScheme(scheme)} className={rowStyles}>
                  <span className="min-w-0 flex-1 space-y-2">
                    <span className="block text-lg font-semibold leading-snug">{scheme.name}</span>
                    {scheme.ministry && <span className="block text-sm text-ink-muted">{scheme.ministry}</span>}
                    <span className="line-clamp-2 block text-sm">{scheme.description}</span>
                    <span className="flex flex-wrap gap-2 pt-1">
                      <Badge tone="warn">Not verified</Badge>
                      <Badge>{scheme.level}</Badge>
                      {scheme.category && <Badge>{scheme.category}</Badge>}
                    </span>
                  </span>
                  <ChevronRight className="mt-1 size-5 shrink-0 text-ink-faint group-hover:text-ink" aria-hidden />
                </button>
              </li>
            ))}
          </ul>
        </section>
      ) : search.hasSearched ? (
        <EmptyState
          icon={SearchX}
          title="No schemes found"
          action={
            <Button variant="secondary" onClick={onEditProfile}>
              Add your details
            </Button>
          }
        >
          Try a shorter search, like “post matric” or “disability”, or add your course and state.
        </EmptyState>
      ) : null}
    </div>
  );
}

function VerifiedResults({ hits, onSelect }: { hits: VerifiedHit[]; onSelect: (id: string) => void }) {
  return (
    <section aria-labelledby="verified-results" className="space-y-3">
      <h2 id="verified-results" className="flex items-center gap-2 text-base font-semibold">
        <ShieldCheck className="size-5 text-ok" aria-hidden /> Checked against official sources
      </h2>
      <ul className="space-y-3">
        {hits.map(({ record, verdict }) => (
          <li key={record.id}>
            <button type="button" onClick={() => onSelect(record.id)} className={rowStyles}>
              <span className="min-w-0 flex-1 space-y-2">
                <span className="block text-lg font-semibold leading-snug">{record.name}</span>
                <span className="block text-sm text-ink-muted">
                  {record.level === "central" ? "Central scheme" : `${record.state} scheme`} on{" "}
                  {record.portal === "other" ? "the official portal" : record.portal}. Last verified {formatDate(record.last_verified)}.
                </span>
                <span className="flex flex-wrap gap-2 pt-1">
                  <VerdictBadge verdict={verdict} verified />
                  <Badge tone="brand">
                    <ShieldCheck aria-hidden /> Verified
                  </Badge>
                </span>
              </span>
              <ChevronRight className="mt-1 size-5 shrink-0 text-ink-faint group-hover:text-ink" aria-hidden />
            </button>
          </li>
        ))}
      </ul>
    </section>
  );
}
