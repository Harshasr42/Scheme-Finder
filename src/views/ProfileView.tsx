import { Search } from "lucide-react";
import { CATEGORIES, GENDERS, STATES } from "../constants";
import { NumberField } from "../components/NumberField";
import { StudentQuestion } from "../components/StudentQuestion";
import { Button } from "../components/ui/Button";
import { Card } from "../components/ui/Card";
import { Field, Input, Select } from "../components/ui/Field";
import { Toggle } from "../components/ui/Toggle";
import { STUDENT_SECTION, type AnswerPatch } from "../lib/studentFields";
import type { StudentDetails } from "../../shared/studentOptions";
import { profileCompleteness } from "../lib/profile";
import type { UserProfile } from "../services/api";

type Props = {
  profile: UserProfile;
  student: StudentDetails;
  onChange: (updates: Partial<UserProfile>) => void;
  onAnswer: (patch: AnswerPatch) => void;
  onClear: () => void;
  onDone: () => void;
};

type FlagKey = "isStudent" | "isFarmer" | "isPWD" | "isBPL";

const FLAGS: Array<{ key: FlagKey; label: string; hint?: string }> = [
  { key: "isStudent", label: "I'm a student" },
  { key: "isPWD", label: "I have a disability", hint: "Some schemes are only for persons with disabilities." },
  { key: "isBPL", label: "My family has a BPL card", hint: "Below Poverty Line ration card." },
  { key: "isFarmer", label: "I'm a farmer, or my family farms" },
];

export function ProfileView({ profile, student, onChange, onAnswer, onClear, onDone }: Props) {
  const completeness = profileCompleteness(profile);
  return (
    <div className="mx-auto max-w-2xl space-y-8">
      <header className="space-y-3">
        <h1 className="text-2xl">Your details</h1>
        <p className="text-ink-muted">
          Answer what you can. Each scholarship only uses the details its rules need, and asks for anything missing.
        </p>
        <div className="space-y-1.5">
          <div className="flex justify-between text-sm">
            <span id="completeness-label" className="font-semibold">
              Basic details
            </span>
            <span className="tabular-nums text-ink-muted">{completeness}% answered</span>
          </div>
          <div
            role="progressbar"
            aria-labelledby="completeness-label"
            aria-valuenow={completeness}
            aria-valuemin={0}
            aria-valuemax={100}
            className="h-2 overflow-hidden rounded-full bg-surface-sunk"
          >
            <div className="h-full rounded-full bg-brand transition-[width] duration-300" style={{ width: `${completeness}%` }} />
          </div>
        </div>
      </header>

      <section aria-labelledby="about-heading" className="space-y-5">
        <h2 id="about-heading" className="text-lg">
          About you
        </h2>
        <div className="grid gap-5 sm:grid-cols-2">
          <NumberField
            label="Age"
            value={profile.age}
            onChange={(age) => onChange({ age })}
            min={1}
            max={120}
            integer
            errorText="Enter your age in whole years, between 1 and 120."
          />
          <Field label="Gender">
            {({ id }) => (
              <Select id={id} value={profile.gender} onChange={(e) => onChange({ gender: e.target.value as UserProfile["gender"] })}>
                <option value="">Not answered</option>
                {GENDERS.map((g) => (
                  <option key={g} value={g}>
                    {g}
                  </option>
                ))}
              </Select>
            )}
          </Field>
          <Field label="State of domicile" hint="The state you belong to, as on your domicile certificate." className="sm:col-span-2">
            {({ id, describedBy }) => (
              <Select
                id={id}
                aria-describedby={describedBy}
                value={profile.state}
                onChange={(e) => onChange({ state: e.target.value as UserProfile["state"] })}
              >
                <option value="">Not answered</option>
                {STATES.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </Select>
            )}
          </Field>
          <Field label="Category">
            {({ id }) => (
              <Select id={id} value={profile.category} onChange={(e) => onChange({ category: e.target.value as UserProfile["category"] })}>
                <option value="">Not answered</option>
                {CATEGORIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </Select>
            )}
          </Field>
          <Field label="Occupation">
            {({ id }) => (
              <Input
                id={id}
                value={profile.occupation}
                onChange={(e) => onChange({ occupation: e.target.value })}
                placeholder="e.g. student"
              />
            )}
          </Field>
          <div className="sm:col-span-2">
            <NumberField
              label="Annual family income (₹)"
              hint="Total yearly income of your whole family (parents or guardians included), in rupees."
              value={profile.annualIncome}
              onChange={(annualIncome) => onChange({ annualIncome })}
              min={0}
              max={1_000_000_000}
              errorText="Enter your family's yearly income in rupees (0 or more)."
            />
          </div>
        </div>
        <Card className="divide-y divide-line py-1 sm:py-1">
          {FLAGS.map((flag) => (
            <Toggle
              key={flag.key}
              label={flag.label}
              hint={flag.hint}
              checked={profile[flag.key]}
              onChange={(checked) => onChange({ [flag.key]: checked })}
            />
          ))}
        </Card>
      </section>

      <section aria-labelledby="student-heading" className="space-y-5 border-t border-line pt-8">
        <div className="space-y-1">
          <h2 id="student-heading" className="text-lg">
            Student details
          </h2>
          <p className="text-sm text-ink-muted">
            Optional. Used only to check scholarships. We never ask for your Aadhaar number, phone number or address.
          </p>
        </div>
        <div className="grid gap-5 sm:grid-cols-2">
          {STUDENT_SECTION.map((field) => (
            <StudentQuestion key={field} field={field} answers={{ profile, student }} onAnswer={onAnswer} />
          ))}
        </div>
      </section>

      <div className="sticky bottom-0 -mx-4 flex flex-col-reverse gap-3 border-t border-line bg-paper/95 px-4 py-3 backdrop-blur sm:flex-row sm:items-center sm:justify-between">
        <p className="text-sm text-ink-muted">
          Saved on this device only.{" "}
          <button type="button" onClick={onClear} className="font-semibold text-danger underline underline-offset-2">
            Clear saved details
          </button>
        </p>
        <Button onClick={onDone}>
          <Search aria-hidden /> Find scholarships
        </Button>
      </div>
    </div>
  );
}
