import { useCallback, useEffect, useState } from "react";
import { INITIAL_PROFILE } from "../constants";
import { parseStoredProfile } from "../lib/profile";
import { readJson, removeKey, writeJson } from "../lib/storage";
import type { UserProfile } from "../services/api";

const PROFILE_KEY = "profile";

const loadProfile = (): UserProfile => parseStoredProfile(readJson("local", PROFILE_KEY));

/** The profile, saved on this device only (localStorage) so it survives reloads. */
export function useProfile() {
  const [profile, setProfile] = useState<UserProfile>(loadProfile);

  useEffect(() => {
    if (JSON.stringify(profile) === JSON.stringify(INITIAL_PROFILE)) removeKey("local", PROFILE_KEY);
    else writeJson("local", PROFILE_KEY, profile);
  }, [profile]);

  const updateProfile = useCallback((updates: Partial<UserProfile>) => {
    setProfile((prev) => ({ ...prev, ...updates }));
  }, []);

  const clearProfile = useCallback(() => setProfile(INITIAL_PROFILE), []);

  return { profile, updateProfile, clearProfile };
}
