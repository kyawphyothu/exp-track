import MaterialIcons from "@expo/vector-icons/MaterialIcons";
import type { ComponentProps } from "react";

import { usePalette } from "@/theme/use-palette";
import type { Palette } from "@/theme/tokens";

export type IconName = ComponentProps<typeof MaterialIcons>["name"];

type Props = {
  name: IconName;
  size?: number;
  color?: keyof Palette;
};

/** MaterialIcons tinted from the palette; decorative unless wrapped by a labelled control. */
export function Icon({ name, size = 22, color = "foreground" }: Props) {
  const palette = usePalette();
  return (
    <MaterialIcons
      name={name}
      size={size}
      color={palette[color]}
      accessibilityElementsHidden
      importantForAccessibility="no"
    />
  );
}
