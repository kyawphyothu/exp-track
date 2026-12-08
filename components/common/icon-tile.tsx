import { View } from "react-native";

import { AppText, type TextVariant } from "./app-text";
import { Icon, type IconName } from "./icon";

type Props = { icon?: IconName; label?: string };

// Symbols run from "K" to "ZWL$"; longer ones step down so they still fit the 40 dp tile.
function labelVariant(label = ""): TextVariant {
  if (label.length <= 2) return "heading";
  return label.length === 3 ? "label" : "caption";
}

/** The muted square that leads a row; a short label stands in for an icon, like a currency symbol. */
export function IconTile({ icon, label }: Props) {
  return (
    <View className="w-10 h-10 rounded-md bg-muted items-center justify-center">
      {icon ? (
        <Icon name={icon} size={20} color="mutedForeground" />
      ) : (
        <AppText variant={labelVariant(label)} tone="muted" numberOfLines={1}>
          {label}
        </AppText>
      )}
    </View>
  );
}
