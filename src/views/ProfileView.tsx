import { motion } from "motion/react";
import { AlertCircle, ArrowRight, Briefcase, FileText, Filter, GraduationCap, HelpCircle, IndianRupee, MapPin, User } from "lucide-react";
import { CATEGORIES, GENDERS, STATES } from "../constants";
import { cn } from "../lib/cn";
import { NumberField } from "../components/NumberField";
import { StudentQuestion } from "../components/StudentQuestion";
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

const FLAGS: Array<{ key: FlagKey; label: string; icon: typeof User }> = [
  { key: "isStudent", label: "Student", icon: GraduationCap },
  { key: "isFarmer", label: "Farmer", icon: AlertCircle },
  { key: "isPWD", label: "PWD", icon: HelpCircle },
  { key: "isBPL", label: "BPL Card", icon: FileText },
];

export function ProfileView({ profile, student, onChange, onAnswer, onClear, onDone }: Props) {
  const completeness = profileCompleteness(profile);
  return (
    <motion.div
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
            <span className="text-xs font-bold text-emerald-600 bg-emerald-50 px-2 py-1 rounded-md">{completeness}% Complete</span>
          </div>
          <div className="h-1.5 w-full bg-stone-100 rounded-full overflow-hidden">
            <motion.div initial={{ width: 0 }} animate={{ width: `${completeness}%` }} className="h-full bg-emerald-500" />
          </div>
        </div>
      </div>
      <p className="text-stone-500 text-sm mb-8">Complete your profile for 100% accurate scheme matching</p>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="space-y-4">
          <NumberField
            label={<><User className="w-4 h-4" /> Age</>}
            value={profile.age}
            onChange={(age) => onChange({ age })}
            min={1}
            max={120}
            integer
            errorText="Enter your age in whole years, between 1 and 120."
          />

          <label className="block">
            <span className="text-sm font-medium text-stone-700 flex items-center gap-2">
              <User className="w-4 h-4" /> Gender
            </span>
            <select
              value={profile.gender}
              onChange={(e) => onChange({ gender: e.target.value as UserProfile["gender"] })}
              className="mt-1 block w-full rounded-xl border-stone-200 bg-stone-50 px-4 py-2"
            >
              <option value="" disabled>Select gender</option>
              {GENDERS.map((g) => <option key={g} value={g}>{g}</option>)}
            </select>
          </label>

          <label className="block">
            <span className="text-sm font-medium text-stone-700 flex items-center gap-2">
              <MapPin className="w-4 h-4" /> State of domicile
            </span>
            <span className="mt-0.5 block text-xs text-stone-500">The state you belong to, as on your domicile certificate.</span>
            <select
              value={profile.state}
              onChange={(e) => onChange({ state: e.target.value as UserProfile["state"] })}
              className="mt-1 block w-full rounded-xl border-stone-200 bg-stone-50 px-4 py-2"
            >
              <option value="" disabled>Select state</option>
              {STATES.map((s) => <option key={s} value={s}>{s}</option>)}
            </select>
          </label>

          <NumberField
            label={<><IndianRupee className="w-4 h-4" /> Annual family income (₹)</>}
            hint="Total yearly income of your whole family (parents or guardians included), in rupees."
            value={profile.annualIncome}
            onChange={(annualIncome) => onChange({ annualIncome })}
            min={0}
            max={1_000_000_000}
            errorText="Enter your family's yearly income in rupees (0 or more)."
          />
        </div>

        <div className="space-y-4">
          <label className="block">
            <span className="text-sm font-medium text-stone-700 flex items-center gap-2">
              <Filter className="w-4 h-4" /> Category
            </span>
            <select
              value={profile.category}
              onChange={(e) => onChange({ category: e.target.value as UserProfile["category"] })}
              className="mt-1 block w-full rounded-xl border-stone-200 bg-stone-50 px-4 py-2"
            >
              <option value="" disabled>Select category</option>
              {CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
            </select>
          </label>

          <label className="block">
            <span className="text-sm font-medium text-stone-700 flex items-center gap-2">
              <Briefcase className="w-4 h-4" /> Occupation
            </span>
            <input
              type="text"
              value={profile.occupation}
              onChange={(e) => onChange({ occupation: e.target.value })}
              className="mt-1 block w-full rounded-xl border-stone-200 bg-stone-50 px-4 py-2"
            />
          </label>

          <div className="grid grid-cols-2 gap-4 pt-2">
            {FLAGS.map((item) => (
              <button
                key={item.key}
                onClick={() => onChange({ [item.key]: !profile[item.key] })}
                className={cn(
                  "flex items-center gap-2 px-4 py-2 rounded-xl border transition-all text-sm",
                  profile[item.key] ? "bg-emerald-50 border-emerald-200 text-emerald-700" : "bg-stone-50 border-stone-200 text-stone-600"
                )}
              >
                <item.icon className="w-4 h-4" />
                {item.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      <section className="mt-10 border-t border-stone-100 pt-8" aria-labelledby="student-heading">
        <h3 id="student-heading" className="text-lg font-bold flex items-center gap-2">
          <GraduationCap className="w-5 h-5 text-emerald-600" /> Student details (optional)
        </h3>
        <p className="text-sm text-stone-500 mt-1 mb-6">
          Used to check scholarships. Answer what you like: a scholarship page asks for anything it needs.
          We never ask for your Aadhaar number, phone number or address.
        </p>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {STUDENT_SECTION.map((field) => (
            <StudentQuestion key={field} field={field} answers={{ profile, student }} onAnswer={onAnswer} />
          ))}
        </div>
      </section>

      <div className="mt-10 flex flex-col-reverse sm:flex-row sm:items-center sm:justify-between gap-4">
        <p className="text-xs text-stone-500">
          Your details are saved on this device only.{" "}
          <button onClick={onClear} className="underline hover:text-stone-700">
            Clear saved details
          </button>
        </p>
        <button
          onClick={onDone}
          className="bg-emerald-600 text-white px-8 py-3 rounded-xl font-bold hover:bg-emerald-700 transition-all flex items-center gap-2"
        >
          Find Schemes <ArrowRight className="w-5 h-5" />
        </button>
      </div>
    </motion.div>
  );
}
