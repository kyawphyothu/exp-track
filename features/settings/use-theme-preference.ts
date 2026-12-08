import { useLiveData } from "@/db/use-live-data";

import { getThemePreference, type ThemePreference } from "./settings-store";

export function useThemePreference(): ThemePreference {
  return useLiveData(getThemePreference, ["settings"]).data ?? "system";
}
