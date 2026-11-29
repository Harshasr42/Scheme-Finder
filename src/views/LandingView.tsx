import { useState } from "react";
import { CheckCircle, Search } from "lucide-react";
import { SourceQuote } from "../components/SourceQuote";
import { VerdictBadge } from "../components/VerdictBadge";
import { Button, buttonStyles } from "../components/ui/Button";
import { Input } from "../components/ui/Field";

const STEPS = [
  { title: "Tell us about your studies", text: "Every question is optional and stays on this device." },
  {
    title: "Search for a scholarship",
    text: "Schemes we've checked against official sources come first. Anything else is marked Not verified.",
  },
  { title: "Check each rule", text: "See which rules you meet, the official wording behind each one, and how to apply." },
];

type Props = { onSearch: (query: string) => void; onStart: () => void };

export function LandingView({ onSearch, onStart }: Props) {
  const [query, setQuery] = useState("");
  return (
    <div className="space-y-14 py-4 sm:py-10">
      <section className="grid items-start gap-10 md:grid-cols-[1.15fr_1fr]">
        <div className="space-y-5">
          <h1 className="max-w-[16ch] text-2xl font-bold sm:text-3xl">Find scholarships that fit you, and see why.</h1>
          <p className="max-w-prose text-lg text-ink-muted">
            We check each scholarship's rules against your details. Every rule is copied from the official scheme page, with the date we
            checked it.
          </p>

          <form
            role="search"
            className="flex flex-col gap-2 sm:flex-row"
            onSubmit={(e) => {
              e.preventDefault();
              onSearch(query.trim());
            }}
          >
            <label htmlFor="home-search" className="sr-only">
              Search scholarships
            </label>
            <Input
              id="home-search"
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="e.g. post matric, disability, Karnataka"
              className="sm:flex-1"
            />
            <Button type="submit">
              <Search aria-hidden /> Search
            </Button>
          </form>
          <p className="text-sm text-ink-muted">
            Better matches if you{" "}
            <button
              type="button"
              onClick={onStart}
              className="font-semibold text-brand underline underline-offset-2 hover:text-brand-hover"
            >
              add your details first
            </button>
            .
          </p>
        </div>

        <figure className="rounded-panel border border-line bg-surface p-4 sm:p-5">
          <figcaption className="mb-4 text-sm text-ink-muted">Example: how one rule is checked</figcaption>
          <div className="flex gap-2.5">
            <CheckCircle className="mt-0.5 size-5 shrink-0 text-ok" aria-label="Meets" />
            <div className="min-w-0 space-y-2">
              <p className="font-semibold">Your family income is within the limit</p>
              <SourceQuote quote="Family income not exceeding Rs. 2.5 lakh per annum." portal="scheme" />
            </div>
          </div>
          <div className="mt-5 flex flex-wrap items-center gap-3 border-t border-line pt-4">
            <VerdictBadge verdict="likely_eligible" verified />
            <span className="text-sm text-ink-muted">when every required rule is met</span>
          </div>
        </figure>
      </section>

      <section aria-labelledby="how-heading" className="space-y-5">
        <h2 id="how-heading" className="text-xl">
          How it works
        </h2>
        <ol className="grid gap-6 sm:grid-cols-3">
          {STEPS.map((step, i) => (
            <li key={step.title} className="flex gap-3 sm:flex-col sm:gap-2">
              <span
                aria-hidden
                className="flex size-8 shrink-0 items-center justify-center rounded-full border border-ok-line bg-brand-soft text-sm font-bold text-brand-soft-ink"
              >
                {i + 1}
              </span>
              <div>
                <h3 className="text-base font-semibold">{step.title}</h3>
                <p className="text-sm text-ink-muted">{step.text}</p>
              </div>
            </li>
          ))}
        </ol>
        <button type="button" onClick={onStart} className={buttonStyles("secondary")}>
          Add your details
        </button>
      </section>

      <p className="max-w-prose border-l-2 border-line-strong pl-3 text-sm text-ink-muted">
        We never ask for your Aadhaar number, phone number or address. Your answers are saved on this device only.
      </p>
    </div>
  );
}
