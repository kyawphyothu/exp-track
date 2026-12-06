import { Pressable } from "react-native";

import type { Palette } from "@/theme/tokens";

import { Icon, type IconName } from "./icon";

type Props = {
  icon: IconName;
  label: string;
  onPress: () => void;
  color?: keyof Palette;
  disabled?: boolean;
};

/** 48dp icon-only control; `label` is its spoken name. */
export function IconButton({ icon, label, onPress, color = "foreground", disabled }: Props) {
  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ disabled: !!disabled }}
      className="w-12 h-12 items-center justify-center rounded-md active:bg-accent disabled:opacity-40"
    >
      <Icon name={icon} color={color} />
    </Pressable>
  );
}
