import { useCallback, useEffect, useState } from "react";
import type { Confirmations } from "../../shared/match";
import { EMPTY_STUDENT, type StudentDetails } from "../../shared/studentOptions";
import { INITIAL_PROFILE } from "../constants";
import { parseStoredConfirmations, parseStoredProfile, parseStoredStudent } from "../lib/profile";
import { readJson, removeKey, writeJson } from "../lib/storage";
import type { UserProfile } from "../services/api";

const PROFILE_KEY = "profile";
// Kept apart from the profile so AI search requests never carry student answers.
const STUDENT_KEY = "student";
/** Per scheme: the student's answers to conditions code can't check. */
const CONFIRMATIONS_KEY = "confirmations";
const NO_CONFIRMATIONS: Record<string, Confirmations> = {};

/** Saves `value` under `key`, or removes the key when it's back to empty. */
function usePersisted<T>(key: string, value: T, empty: T) {
  useEffect(() => {
    if (JSON.stringify(value) === JSON.stringify(empty)) removeKey("local", key);
    else writeJson("local", key, value);
  }, [key, value, empty]);
}

/** The profile and student answers, saved on this device only (localStorage) so they survive reloads. */
export function useProfile() {
  const [profile, setProfile] = useState<UserProfile>(() => parseStoredProfile(readJson("local", PROFILE_KEY)));
  const [student, setStudent] = useState<StudentDetails>(() => parseStoredStudent(readJson("local", STUDENT_KEY)));
  usePersisted(PROFILE_KEY, profile, INITIAL_PROFILE);
  const [confirmations, setConfirmations] = useState(() => parseStoredConfirmations(readJson("local", CONFIRMATIONS_KEY)));
  usePersisted(STUDENT_KEY, student, EMPTY_STUDENT);
  usePersisted(CONFIRMATIONS_KEY, confirmations, NO_CONFIRMATIONS);

  const updateProfile = useCallback((updates: Partial<UserProfile>) => setProfile((prev) => ({ ...prev, ...updates })), []);
  const updateStudent = useCallback((updates: Partial<StudentDetails>) => setStudent((prev) => ({ ...prev, ...updates })), []);

  /** null clears the answer. */
  const confirm = useCallback((schemeId: string, conditionId: string, value: boolean | null) => {
    setConfirmations((prev) => {
      const { [conditionId]: _old, ...rest } = prev[schemeId] ?? {};
      const next = value === null ? rest : { ...rest, [conditionId]: value };
      const { [schemeId]: _scheme, ...others } = prev;
      return Object.keys(next).length ? { ...others, [schemeId]: next } : others;
    });
  }, []);

  const clearProfile = useCallback(() => {
    setProfile(INITIAL_PROFILE);
    setStudent(EMPTY_STUDENT);
    setConfirmations(NO_CONFIRMATIONS);
  }, []);

  return { profile, updateProfile, student, updateStudent, confirmations, confirm, clearProfile };
}
