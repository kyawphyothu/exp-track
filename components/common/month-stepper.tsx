import { View } from "react-native";

import { addMonths, formatMonth, isSameMonth } from "@/lib/dates";

import { AppText } from "./app-text";
import { IconButton } from "./icon-button";

type Props = {
  month: Date;
  onChange: (month: Date) => void;
};

export function MonthStepper({ month, onChange }: Props) {
  const isCurrent = isSameMonth(month, new Date());
  return (
    <View className="flex-row items-center justify-between">
      <IconButton icon="chevron-left" label="Previous month" onPress={() => onChange(addMonths(month, -1))} />
      <AppText variant="heading" accessibilityRole="header" accessibilityLiveRegion="polite">
        {formatMonth(month)}
      </AppText>
      <IconButton
        icon="chevron-right"
        label="Next month"
        onPress={() => onChange(addMonths(month, 1))}
        disabled={isCurrent}
      />
    </View>
  );
}
