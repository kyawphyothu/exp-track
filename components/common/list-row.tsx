import type { ReactNode } from "react";
import { Pressable, View } from "react-native";

import { AppText } from "./app-text";
import { Icon, type IconName } from "./icon";
import { IconTile } from "./icon-tile";

type Props = {
  title: string;
  subtitle?: string;
  icon?: IconName;
  /** A custom tile, such as a currency symbol; takes precedence over icon. */
  leading?: ReactNode;
  trailing?: ReactNode;
  onPress?: () => void;
  onLongPress?: () => void;
  showChevron?: boolean;
  accessibilityLabel?: string;
  accessibilityHint?: string;
  /** Hairline rule under the row, the ledger line. */
  ruled?: boolean;
};

export function ListRow({
  title,
  subtitle,
  icon,
  leading,
  trailing,
  onPress,
  onLongPress,
  showChevron,
  accessibilityLabel,
  accessibilityHint,
  ruled = true,
}: Props) {
  const content = (
    <>
      {leading || icon ? <View className="mr-3">{leading ?? <IconTile icon={icon} />}</View> : null}
      <View className="flex-1 py-3">
        <AppText numberOfLines={1}>{title}</AppText>
        {subtitle ? (
          <AppText variant="caption" tone="muted" numberOfLines={1}>
            {subtitle}
          </AppText>
        ) : null}
      </View>
      {trailing ? <View className="ml-3 items-end">{trailing}</View> : null}
      {showChevron ? (
        <View className="ml-1">
          <Icon name="chevron-right" color="mutedForeground" />
        </View>
      ) : null}
    </>
  );

  const rowClass = `min-h-14 flex-row items-center ${ruled ? "border-b border-border" : ""}`;

  if (!onPress && !onLongPress) {
    return (
      <View className={rowClass} accessible accessibilityLabel={accessibilityLabel}>
        {content}
      </View>
    );
  }
  return (
    <Pressable
      onPress={onPress}
      onLongPress={onLongPress}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel ?? title}
      accessibilityHint={accessibilityHint}
      className="-mx-4 px-4 active:bg-accent"
    >
      <View className={rowClass}>{content}</View>
    </Pressable>
  );
}
