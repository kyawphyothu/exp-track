import { BottomTabBarHeightContext } from "expo-router/js-tabs";
import { useContext } from "react";
import { Pressable } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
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
      className="absolute right-4 h-14 w-14 items-center justify-center rounded-full bg-primary active:opacity-80"
      style={{ bottom: 16 + (inTabs ? 0 : insets.bottom), elevation: 4 }}
    >
      <Icon name="add" color="primaryForeground" />
    </Pressable>
  );
}
