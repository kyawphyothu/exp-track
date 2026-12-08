import { View } from "react-native";

import {
  Actionsheet,
  ActionsheetBackdrop,
  ActionsheetContent,
  ActionsheetDragIndicator,
  ActionsheetDragIndicatorWrapper,
  ActionsheetFlatList,
  ActionsheetItem,
} from "@/components/ui/actionsheet";

import { AppText } from "./app-text";
import { Icon, type IconName } from "./icon";

export type SelectOption<T extends string | number> = {
  value: T;
  label: string;
  description?: string;
  icon?: IconName;
};

type Props<T extends string | number> = {
  open: boolean;
  onClose: () => void;
  title: string;
  options: SelectOption<T>[];
  value: T | null;
  onChange: (value: T) => void;
  emptyMessage?: string;
  footerAction?: { label: string; onPress: () => void };
};

/** Bottom sheet of choices; closes on pick, backdrop tap or the Android back button. */
export function OptionSheet<T extends string | number>({
  open,
  onClose,
  title,
  options,
  value,
  onChange,
  emptyMessage = "Nothing to choose yet.",
  footerAction,
}: Props<T>) {
  return (
    <Actionsheet isOpen={open} onClose={onClose}>
      <ActionsheetBackdrop />
      <ActionsheetContent>
        <ActionsheetDragIndicatorWrapper>
          <ActionsheetDragIndicator />
        </ActionsheetDragIndicatorWrapper>
        <View className="w-full px-4 pb-2">
          <AppText variant="heading" accessibilityRole="header">
            {title}
          </AppText>
        </View>
        {options.length === 0 ? (
          <AppText tone="muted" className="w-full px-4 py-4">
            {emptyMessage}
          </AppText>
        ) : (
          <ActionsheetFlatList
            className="w-full"
            data={options}
            keyExtractor={(item) => String((item as SelectOption<T>).value)}
            renderItem={({ item }) => {
              const option = item as SelectOption<T>;
              const isSelected = option.value === value;
              return (
                <ActionsheetItem
                  onPress={() => {
                    onChange(option.value);
                    onClose();
                  }}
                  accessibilityRole="radio"
                  accessibilityState={{ checked: isSelected }}
                  accessibilityLabel={option.description ? `${option.label}, ${option.description}` : option.label}
                >
                  {option.icon ? <Icon name={option.icon} size={20} color="mutedForeground" /> : null}
                  <View className="flex-1">
                    <AppText>{option.label}</AppText>
                    {option.description ? (
                      <AppText variant="caption" tone="muted">
                        {option.description}
                      </AppText>
                    ) : null}
                  </View>
                  {isSelected ? <Icon name="check" color="primary" /> : null}
                </ActionsheetItem>
              );
            }}
          />
        )}
        {footerAction ? (
          <ActionsheetItem
            onPress={() => {
              onClose();
              footerAction.onPress();
            }}
            accessibilityRole="button"
            accessibilityLabel={footerAction.label}
          >
            <Icon name="add" size={20} color="primary" />
            <AppText tone="primary" variant="label">
              {footerAction.label}
            </AppText>
          </ActionsheetItem>
        ) : null}
      </ActionsheetContent>
    </Actionsheet>
  );
}
