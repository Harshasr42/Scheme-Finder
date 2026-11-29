import { useState, type ReactNode } from "react";
import { SearchX } from "lucide-react";
import { fixture } from "../../shared/testFixtures";
import type { SchemeRecord } from "../../shared/schemeRecord";
import { todayInIndia } from "../../shared/match";
import { SourceQuote } from "../components/SourceQuote";
import { ThemeToggle } from "../components/ThemeToggle";
import { DeadlineBadge, SourceBadge } from "../components/TrustBadges";
import { VerdictBadge } from "../components/VerdictBadge";
import { Badge } from "../components/ui/Badge";
import { Button } from "../components/ui/Button";
import { Card } from "../components/ui/Card";
import { Field, Input, Select } from "../components/ui/Field";
import { SchemeCardSkeleton, Skeleton } from "../components/ui/Skeleton";
import { EmptyState, ErrorState } from "../components/ui/States";
import { Toggle } from "../components/ui/Toggle";
import { useTheme } from "../hooks/useTheme";

// Dev-only page (#/design) for reviewing tokens and components in both themes. Not in the production build.
// Scheme data here is the invented test fixture, never real scheme facts.

const SWATCHES = [
  "paper",
  "surface",
  "surface-sunk",
  "ink",
  "ink-muted",
  "ink-faint",
  "line",
  "line-strong",
  "brand",
  "brand-hover",
  "brand-soft",
  "highlight",
  "highlight-soft",
  "ok",
  "ok-soft",
  "warn",
  "warn-soft",
  "danger",
  "danger-soft",
];

const addDays = (iso: string, days: number) => {
  const d = new Date(`${iso}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() + days);
  return d.toISOString().slice(0, 10);
};
const today = todayInIndia();
const withDeadline = (open: string | null, deadline: string): SchemeRecord => ({
  ...fixture,
  application_open: open,
  application_deadline: deadline,
  deadline_verified_on: today,
});

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="space-y-4 border-t border-line pt-6">
      <h2 className="text-lg">{title}</h2>
      {children}
    </section>
  );
}

export default function DesignGallery() {
  const theme = useTheme();
  const [toggle, setToggle] = useState(true);
  const [income, setIncome] = useState("abc");

  return (
    <main className="mx-auto max-w-2xl space-y-8 px-4 py-8">
      <header className="flex items-center justify-between gap-4">
        <h1 className="text-2xl">Design tokens and components</h1>
        <ThemeToggle pref={theme.pref} onChange={theme.setPref} />
      </header>

      <Section title="Colour">
        <ul className="grid grid-cols-2 gap-2 sm:grid-cols-3">
          {SWATCHES.map((name) => (
            <li key={name} className="flex items-center gap-2 text-xs">
              <span className="size-8 shrink-0 rounded-control border border-line" style={{ background: `var(--${name})` }} />
              <code className="text-ink-muted">{name}</code>
            </li>
          ))}
        </ul>
      </Section>

      <Section title="Type">
        <div className="space-y-3">
          <p className="text-3xl font-bold">Scholarships you can check</p>
          <p className="text-2xl font-semibold">Post Matric Scholarship</p>
          <p className="text-xl font-semibold">Who can apply</p>
          <p className="text-lg font-semibold">Documents you need</p>
          <p className="max-w-prose">
            Body text. Family income must not exceed ₹2,50,000 a year. Every rule on this page is copied from the official guidelines, with
            the date it was last checked.
          </p>
          <p className="text-sm text-ink-muted">Small text for hints and secondary details.</p>
          <p className="text-xs text-ink-muted">Extra small text for captions.</p>
        </div>
        <div className="space-y-2 rounded-panel border border-line bg-surface p-4">
          <p lang="hi" className="text-xl font-semibold">
            छात्रवृत्ति खोजें
          </p>
          <p lang="hi">आवेदन करने से पहले आधिकारिक पोर्टल पर अंतिम तिथि और पात्रता की पुष्टि करें।</p>
          <p lang="kn" className="text-xl font-semibold">
            ವಿದ್ಯಾರ್ಥಿವೇತನ ಹುಡುಕಿ
          </p>
          <p lang="kn">ಅರ್ಜಿ ಸಲ್ಲಿಸುವ ಮೊದಲು ಅಧಿಕೃತ ಪೋರ್ಟಲ್‌ನಲ್ಲಿ ಕೊನೆಯ ದಿನಾಂಕ ಮತ್ತು ಅರ್ಹತೆಯನ್ನು ಖಚಿತಪಡಿಸಿಕೊಳ್ಳಿ.</p>
        </div>
        <div className="space-y-2 rounded-panel border border-line bg-surface p-4">
          {(["text-xs", "text-sm", "text-base"] as const).map((size) => (
            <div key={size} className={size}>
              <p className="text-ink-muted">
                {size === "text-xs" ? "13px (badges, captions)" : size === "text-sm" ? "15px (hints, small body)" : "16px (body)"}
              </p>
              <p lang="hi">पारिवारिक आय ₹2,50,000 से अधिक नहीं होनी चाहिए।</p>
              <p lang="kn">ಕುಟುಂಬದ ಆದಾಯ ₹2,50,000 ಮೀರಬಾರದು.</p>
            </div>
          ))}
        </div>
      </Section>

      <Section title="Buttons">
        <div className="flex flex-wrap gap-2">
          <Button>Check eligibility</Button>
          <Button variant="secondary">Edit details</Button>
          <Button variant="quiet">Show all documents</Button>
          <Button variant="danger">Clear saved details</Button>
          <Button disabled>Disabled</Button>
          <Button variant="secondary" disabled>
            Disabled secondary
          </Button>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button size="sm">Small primary</Button>
          <Button size="sm" variant="secondary">
            Small secondary
          </Button>
        </div>
      </Section>

      <Section title="Fields">
        <Field label="Search" hint="A scheme name, or words like “post matric” or “SC”.">
          {({ id, describedBy }) => <Input id={id} aria-describedby={describedBy} placeholder="e.g. post matric scholarship" />}
        </Field>
        <Field label="State you live in">
          {({ id }) => (
            <Select id={id} defaultValue="">
              <option value="">Choose a state</option>
              <option>Karnataka</option>
              <option>Maharashtra</option>
            </Select>
          )}
        </Field>
        <Field
          label="Annual family income (₹)"
          hint="Total yearly income of your whole family, in rupees."
          error={/^\d*$/.test(income) ? undefined : "Enter a whole number of rupees, like 180000."}
        >
          {({ id, describedBy, invalid }) => (
            <Input
              id={id}
              inputMode="numeric"
              aria-describedby={describedBy}
              aria-invalid={invalid}
              value={income}
              onChange={(e) => setIncome(e.target.value)}
            />
          )}
        </Field>
        <Card className="py-1 sm:py-1">
          <Toggle label="I live in a hostel" hint="Some schemes pay a higher amount to hostellers." checked={toggle} onChange={setToggle} />
          <div className="border-t border-line" />
          <Toggle label="I have a disability certificate" checked={!toggle} onChange={(v) => setToggle(!v)} />
        </Card>
      </Section>

      <Section title="Badges">
        <div className="flex flex-wrap gap-2">
          <Badge>Central</Badge>
          <Badge tone="brand">Verified</Badge>
          <Badge tone="ok">Open</Badge>
          <Badge tone="warn">Not verified</Badge>
          <Badge tone="danger">Closed</Badge>
        </div>
        <div className="flex flex-wrap gap-2">
          <VerdictBadge verdict="likely_eligible" verified />
          <VerdictBadge verdict="needs_details" verified />
          <VerdictBadge verdict="likely_not_eligible" verified />
          <VerdictBadge verdict="likely_eligible" verified={false} />
        </div>
      </Section>

      <Section title="Trust">
        <SourceBadge record={fixture} />
        <SourceQuote quote="Family income not exceeding Rs. 2.5 lakh." portal="NSP" />
        <div className="space-y-2">
          <DeadlineBadge record={fixture} />
          <DeadlineBadge record={withDeadline(addDays(today, -10), addDays(today, 30))} />
          <DeadlineBadge record={withDeadline(addDays(today, 10), addDays(today, 60))} />
          <DeadlineBadge record={withDeadline(null, addDays(today, -5))} />
        </div>
      </Section>

      <Section title="Cards">
        <Card>
          <div className="flex flex-wrap items-start justify-between gap-2">
            <h3 className="text-lg">Test Post-Matric Scholarship</h3>
            <Badge tone="brand">Verified</Badge>
          </div>
          <p className="mt-1 text-sm text-ink-muted">Test Ministry. Central scheme on NSP.</p>
          <VerdictBadge className="mt-3" verdict="needs_details" verified />
        </Card>
        <Card tone="ok">Tone: ok</Card>
        <Card tone="warn">Tone: warn</Card>
        <Card tone="danger">Tone: danger</Card>
      </Section>

      <Section title="Loading, error and empty">
        <div role="status" className="space-y-3">
          <span className="sr-only">Loading schemes</span>
          <SchemeCardSkeleton />
          <Skeleton className="h-4 w-1/2" />
        </div>
        <ErrorState
          title="Couldn't load schemes"
          message="The search service didn't respond. Check your connection and try again."
          onRetry={() => {}}
        />
        <EmptyState icon={SearchX} title="No schemes match “nursing diploma”" action={<Button variant="secondary">Clear search</Button>}>
          Try a shorter search, or add your course and state to your details.
        </EmptyState>
      </Section>
    </main>
  );
}
