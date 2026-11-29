import { cn } from "../../lib/cn";

/** A placeholder block while content loads. Decorative: pair it with a status message for screen readers. */
export function Skeleton({ className }: { className?: string }) {
  return <div aria-hidden className={cn("animate-pulse rounded-control bg-surface-sunk", className)} />;
}

/** The shape of a scheme card, for search results that are still loading. */
export function SchemeCardSkeleton() {
  return (
    <div aria-hidden className="rounded-panel border border-line bg-surface p-4 sm:p-5 space-y-3">
      <Skeleton className="h-5 w-3/4" />
      <Skeleton className="h-4 w-full" />
      <Skeleton className="h-4 w-5/6" />
      <div className="flex gap-2 pt-1">
        <Skeleton className="h-6 w-28 rounded-full" />
        <Skeleton className="h-6 w-20 rounded-full" />
      </div>
    </div>
  );
}

/** Placeholder while a scheme page's code loads. */
export function DetailSkeleton() {
  return (
    <div role="status" className="mx-auto max-w-2xl space-y-4">
      <span className="sr-only">Loading</span>
      <Skeleton className="h-6 w-24 rounded-full" />
      <Skeleton className="h-9 w-4/5" />
      <Skeleton className="h-4 w-1/2" />
      <Skeleton className="h-32 w-full rounded-panel" />
    </div>
  );
}
