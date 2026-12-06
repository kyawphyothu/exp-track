import { Pressable, View } from "react-native";

import { AppText, Icon, type IconName } from "@/components/common";

import { CATEGORY_ICONS } from "../icons";

type Props = {
  value: string;
  onChange: (icon: IconName) => void;
};

export function IconPicker({ value, onChange }: Props) {
  return (
    <View className="mb-4">
      <AppText variant="label" className="mb-1.5">
        Icon
      </AppText>
      <View className="flex-row flex-wrap gap-2" accessibilityRole="radiogroup" accessibilityLabel="Icon">
        {CATEGORY_ICONS.map((icon) => {
          const selected = icon.name === value;
          return (
            <Pressable
              key={icon.name}
              onPress={() => onChange(icon.name)}
              accessibilityRole="radio"
              accessibilityState={{ checked: selected }}
              accessibilityLabel={icon.label}
              className={`will-change-pressable w-12 h-12 items-center justify-center rounded-md border ${
                selected ? "border-2 border-primary bg-card active:bg-accent" : "border-border bg-card active:bg-accent"
              }`}
            >
              <Icon name={icon.name} color={selected ? "primary" : "mutedForeground"} />
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}
