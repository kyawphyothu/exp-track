import { BottomTabBarHeightContext } from "expo-router/js-tabs";
import { useContext } from "react";
import { Pressable } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { fonts } from "@/theme/tokens";

import { AppText } from "./app-text";
import { Icon } from "./icon";

type Props = {
  label: string;
  onPress: () => void;
};

/** The one elevated element on a screen: the primary "add" action. */
export function AddFab({ label, onPress }: Props) {
  const insets = useSafeAreaInsets();
  // Inside tabs the tab bar already clears the gesture area; stack screens draw edge to edge.
  const inTabs = useContext(BottomTabBarHeightContext) !== undefined;
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={label}
      className="absolute right-4 min-h-14 flex-row items-center gap-2 rounded-[10px] bg-primary px-5 active:opacity-80"
      style={{ bottom: 16 + (inTabs ? 0 : insets.bottom), elevation: 4 }}
    >
      <Icon name="add" color="primaryForeground" />
      <AppText tone="onPrimary" style={{ fontFamily: fonts.medium }}>
        {label}
      </AppText>
    </Pressable>
  );
}
