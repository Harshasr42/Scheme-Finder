import { cn } from "../lib/cn";

/**
 * The exact line from the official source that a rule came from, marked like a highlighter on a printed
 * circular. This is the app's one loud visual: every checked fact shows where it was read.
 */
export function SourceQuote({ quote, portal, className }: { quote: string; portal?: string; className?: string }) {
  return (
    <figure className={cn("border-l-2 border-highlight pl-3", className)}>
      <blockquote className="text-sm text-ink">
        <mark className="box-decoration-clone rounded-[3px] bg-highlight-soft px-1 py-0.5 text-ink">“{quote}”</mark>
      </blockquote>
      {portal && <figcaption className="mt-1 text-xs text-ink-muted">From the {portal} guidelines</figcaption>}
    </figure>
  );
}
