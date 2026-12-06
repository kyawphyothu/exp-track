import { Pressable, View } from "react-native";

import { AppText } from "./app-text";

export type Segment<T extends string> = { value: T; label: string };

type Props<T extends string> = {
  segments: Segment<T>[];
  value: T;
  onChange: (value: T) => void;
  accessibilityLabel: string;
};

export function SegmentedControl<T extends string>({ segments, value, onChange, accessibilityLabel }: Props<T>) {
  return (
    <View
      className="flex-row rounded-md border border-input bg-card p-[3px]"
      accessibilityRole="radiogroup"
      accessibilityLabel={accessibilityLabel}
    >
      {segments.map((segment) => {
        const selected = segment.value === value;
        return (
          <Pressable
            key={segment.value}
            onPress={() => onChange(segment.value)}
            accessibilityRole="radio"
            accessibilityState={{ checked: selected }}
            accessibilityLabel={segment.label}
            className={`will-change-pressable flex-1 min-h-11 items-center justify-center rounded-[4px] ${
              selected ? "bg-foreground active:opacity-90" : "active:bg-accent"
            }`}
          >
            <AppText variant="label" tone={selected ? "inverse" : "default"}>
              {segment.label}
            </AppText>
          </Pressable>
        );
      })}
    </View>
  );
}
