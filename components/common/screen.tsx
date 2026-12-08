import type { ReactNode } from "react";
import { ScrollView, View, type ScrollViewProps } from "react-native";

type Props = {
  children: ReactNode;
  /** Wraps content in a ScrollView. Leave off for screens that own a FlatList. */
  scroll?: boolean;
  /** Extra bottom space so the floating add button never covers the last row. */
  withFab?: boolean;
  contentClassName?: string;
  refreshControl?: ScrollViewProps["refreshControl"];
};

export function Screen({ children, scroll, withFab, contentClassName, refreshControl }: Props) {
  if (!scroll) {
    return <View className={`flex-1 bg-background ${contentClassName ?? ""}`}>{children}</View>;
  }
  return (
    <ScrollView
      className="flex-1 bg-background"
      contentContainerClassName={`px-4 pt-3 ${withFab ? "pb-28" : "pb-10"} ${contentClassName ?? ""}`}
      keyboardShouldPersistTaps="handled"
      automaticallyAdjustKeyboardInsets
      refreshControl={refreshControl}
    >
      {children}
    </ScrollView>
  );
}
