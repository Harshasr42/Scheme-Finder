import { useState } from "react";
import { fixture } from "../../shared/testFixtures";
import type { SchemeRecord } from "../../shared/schemeRecord";
import { Footer } from "../components/Footer";
import { NavBar } from "../components/NavBar";
import { INITIAL_PROFILE } from "../constants";
import { useTheme } from "../hooks/useTheme";
import { EMPTY_STUDENT } from "../../shared/studentOptions";
import type { UserProfile } from "../services/api";
import type { Language } from "../types";
import { VerifiedSchemeView } from "./VerifiedSchemeView";

// Dev-only (#/design/verified): the real verified scheme page, filled with the invented test fixture,
// because no real record is approved yet. Never in the production build.
const record: SchemeRecord = {
  ...fixture,
  benefits: ["Tuition fee reimbursement.", "A yearly maintenance allowance."],
  documents: ["Income certificate", "Caste certificate", "Previous year mark sheet", "Bank passbook"],
  how_to_apply: ["Apply on the portal.", "Upload your documents.", "Get your application verified by your institution."],
  rules: {
    ...fixture.rules,
    other_conditions: [
      {
        id: "regular_course",
        mandatory: true,
        text: "You study the course full time.",
        source_quote: "Students in full time courses only.",
      },
    ],
  },
};

export default function VerifiedPreview() {
  const theme = useTheme();
  const [language, setLanguage] = useState<Language>("English");
  const [profile, setProfile] = useState<UserProfile>({ ...INITIAL_PROFILE, annualIncome: 180000 });
  const [student, setStudent] = useState(EMPTY_STUDENT);
  const [confirmations, setConfirmations] = useState<Record<string, boolean>>({});
  return (
    <div className="min-h-screen">
      <NavBar
        view="verified-detail"
        language={language}
        onLanguageChange={setLanguage}
        onNavigate={() => {}}
        theme={theme.pref}
        onThemeChange={theme.setPref}
      />
      <main className="mx-auto max-w-4xl px-4 py-6 sm:py-10">
        <VerifiedSchemeView
          record={record}
          answers={{ profile, student }}
          confirmations={confirmations}
          language={language}
          onAnswer={(patch) => {
            if (patch.profile) setProfile((p) => ({ ...p, ...patch.profile }));
            if (patch.student) setStudent((s) => ({ ...s, ...patch.student }));
          }}
          onConfirm={(id, value) => setConfirmations((c) => (value === null ? c : { ...c, [id]: value }))}
          onBack={() => {}}
        />
      </main>
      <Footer />
    </div>
  );
}
