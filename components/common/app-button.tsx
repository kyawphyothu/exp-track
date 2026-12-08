import { ActivityIndicator } from "react-native";

import { Button, ButtonText } from "@/components/ui/button";
import { fonts } from "@/theme/tokens";
import { usePalette } from "@/theme/use-palette";
import type { Palette } from "@/theme/tokens";

import { Icon, type IconName } from "./icon";

type Variant = "default" | "destructive" | "outline" | "secondary" | "ghost";

type Props = {
  label: string;
  onPress: () => void;
  variant?: Variant;
  icon?: IconName;
  disabled?: boolean;
  loading?: boolean;
  className?: string;
  accessibilityHint?: string;
};

const iconColor: Record<Variant, keyof Palette> = {
  default: "primaryForeground",
  destructive: "card",
  outline: "foreground",
  secondary: "foreground",
  ghost: "foreground",
};

export function AppButton({
  label,
  onPress,
  variant = "default",
  icon,
  disabled,
  loading,
  className,
  accessibilityHint,
}: Props) {
  const palette = usePalette();
  const isDisabled = disabled || loading;
  return (
    <Button
      variant={variant}
      onPress={onPress}
      isDisabled={isDisabled}
      className={className}
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityHint={accessibilityHint}
      accessibilityState={{ disabled: !!isDisabled, busy: !!loading }}
    >
      {loading ? (
        <ActivityIndicator color={palette[iconColor[variant]]} />
      ) : icon ? (
        <Icon name={icon} size={20} color={iconColor[variant]} />
      ) : null}
      <ButtonText style={{ fontFamily: fonts.medium }}>{label}</ButtonText>
    </Button>
  );
}
