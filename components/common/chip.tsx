import { Pressable } from "react-native";

import { AppText } from "./app-text";
import { Icon } from "./icon";

type Props = {
  label: string;
  selected?: boolean;
  onPress: () => void;
  /** Shows a clear affordance when a filter is active. */
  onClear?: () => void;
  accessibilityHint?: string;
};

export function Chip({ label, selected, onPress, onClear, accessibilityHint }: Props) {
  return (
    <Pressable
      onPress={selected && onClear ? onClear : onPress}
      accessibilityRole="button"
      accessibilityState={{ selected: !!selected }}
      accessibilityLabel={selected && onClear ? `${label}, clear filter` : label}
      accessibilityHint={accessibilityHint}
      className={`will-change-pressable min-h-12 flex-row items-center gap-1 rounded-md border px-3 ${
        selected ? "border-foreground bg-foreground active:opacity-90" : "border-input bg-card active:bg-accent"
      }`}
    >
      <AppText variant="label" tone={selected ? "inverse" : "default"}>
        {label}
      </AppText>
      {selected && onClear ? <Icon name="close" size={16} color="background" /> : null}
    </Pressable>
  );
}
