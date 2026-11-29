import { motion } from "motion/react";
import { AlertCircle, ArrowRight, Briefcase, FileText, Filter, GraduationCap, HelpCircle, IndianRupee, MapPin, User } from "lucide-react";
import { CATEGORIES, GENDERS, STATES } from "../constants";
import { cn } from "../lib/cn";
import { parseNumberInput, profileCompleteness } from "../lib/profile";
import type { UserProfile } from "../services/api";

type Props = {
  profile: UserProfile;
  onChange: (updates: Partial<UserProfile>) => void;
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

export function ProfileView({ profile, onChange, onClear, onDone }: Props) {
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
          <label className="block">
            <span className="text-sm font-medium text-stone-700 flex items-center gap-2">
              <User className="w-4 h-4" /> Age
            </span>
            <input
              type="number"
              value={profile.age ?? ""}
              onChange={(e) => onChange({ age: parseNumberInput(e.target.value) })}
              className="mt-1 block w-full rounded-xl border-stone-200 bg-stone-50 px-4 py-2 focus:border-emerald-500 focus:ring-emerald-500"
            />
          </label>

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
              <MapPin className="w-4 h-4" /> State
            </span>
            <select
              value={profile.state}
              onChange={(e) => onChange({ state: e.target.value as UserProfile["state"] })}
              className="mt-1 block w-full rounded-xl border-stone-200 bg-stone-50 px-4 py-2"
            >
              {STATES.map((s) => <option key={s} value={s}>{s}</option>)}
            </select>
          </label>

          <label className="block">
            <span className="text-sm font-medium text-stone-700 flex items-center gap-2">
              <IndianRupee className="w-4 h-4" /> Annual Income (₹)
            </span>
            <input
              type="number"
              value={profile.annualIncome ?? ""}
              onChange={(e) => onChange({ annualIncome: parseNumberInput(e.target.value) })}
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
              onChange={(e) => onChange({ category: e.target.value as UserProfile["category"] })}
              className="mt-1 block w-full rounded-xl border-stone-200 bg-stone-50 px-4 py-2"
            >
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
