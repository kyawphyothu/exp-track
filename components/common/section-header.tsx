import { Pressable, View } from "react-native";

import { AppText } from "./app-text";

type Props = {
  title: string;
  action?: { label: string; onPress: () => void; accessibilityLabel?: string };
  className?: string;
};

export function SectionHeader({ title, action, className }: Props) {
  return (
    <View className={`flex-row items-center justify-between pt-5 pb-1 min-h-12 ${className ?? ""}`}>
      <AppText variant="heading" accessibilityRole="header">
        {title}
      </AppText>
      {action ? (
        <Pressable
          onPress={action.onPress}
          accessibilityRole="button"
          accessibilityLabel={action.accessibilityLabel ?? action.label}
          hitSlop={8}
          className="min-h-12 justify-center px-2 -mr-2 rounded-md active:bg-accent"
        >
          <AppText variant="label" tone="primary">
            {action.label}
          </AppText>
        </Pressable>
      ) : null}
    </View>
  );
}
