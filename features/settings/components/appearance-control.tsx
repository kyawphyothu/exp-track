import { SegmentedControl } from "@/components/common";
import { errorMessage } from "@/lib/errors";
import { notify } from "@/lib/notify";

import { setThemePreference, type ThemePreference } from "../settings-store";
import { useThemePreference } from "../use-theme-preference";

const SEGMENTS: { value: ThemePreference; label: string }[] = [
  { value: "system", label: "System" },
  { value: "light", label: "Light" },
  { value: "dark", label: "Dark" },
];

export function AppearanceControl() {
  const value = useThemePreference();
  return (
    <SegmentedControl
      accessibilityLabel="Appearance"
      segments={SEGMENTS}
      value={value}
      onChange={(next) => setThemePreference(next).catch((e) => notify(errorMessage(e)))}
    />
  );
}
