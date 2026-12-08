import { Switch, View } from "react-native";

import { usePalette } from "@/theme/use-palette";

import { AppText } from "./app-text";

type Props = {
  label: string;
  description?: string;
  value: boolean;
  onChange: (value: boolean) => void;
};

export function SwitchRow({ label, description, value, onChange }: Props) {
  const palette = usePalette();
  return (
    <View className="mb-4 min-h-12 flex-row items-center gap-3">
      <View className="flex-1">
        <AppText>{label}</AppText>
        {description ? (
          <AppText variant="caption" tone="muted">
            {description}
          </AppText>
        ) : null}
      </View>
      <Switch
        value={value}
        onValueChange={onChange}
        accessibilityLabel={label}
        accessibilityHint={description}
        trackColor={{ false: palette.input, true: palette.primary }}
        thumbColor={palette.card}
      />
    </View>
  );
}
