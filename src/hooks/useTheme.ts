import { useEffect, useState } from "react";
import { applyTheme, loadThemePref, saveThemePref, watchSystemTheme, type ThemePref } from "../lib/theme";

export function useTheme() {
  const [pref, setPref] = useState<ThemePref>(loadThemePref);

  useEffect(() => {
    applyTheme(pref);
    saveThemePref(pref);
    if (pref !== "system") return;
    return watchSystemTheme(() => applyTheme("system"));
  }, [pref]);

  return { pref, setPref };
}
