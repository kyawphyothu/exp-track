import { MaterialIcons } from "@expo/vector-icons";
import type { ColorValue } from "react-native";
import { useRouter } from "expo-router";
import { Tabs } from "expo-router/js-tabs";

import { IconButton } from "@/components/common";
import { fonts } from "@/theme/tokens";
import { usePalette } from "@/theme/use-palette";

type IconName = keyof typeof MaterialIcons.glyphMap;

function TabIcon({ name, color }: { name: IconName; color: ColorValue }) {
  return (
    <MaterialIcons
      name={name}
      size={24}
      color={typeof color === "string" ? color : undefined}
      importantForAccessibility="no"
      accessibilityElementsHidden
    />
  );
}

function tabIcon(name: IconName) {
  return function renderTabIcon({ color }: { color: ColorValue }) {
    return <TabIcon name={name} color={color} />;
  };
}

export default function TabsLayout() {
  const palette = usePalette();
  const router = useRouter();
  const scanButton = () => (
    <IconButton icon="document-scanner" label="Scan receipt" onPress={() => router.push("/scan")} />
  );
  return (
    <Tabs
      screenOptions={{
        animation: "fade",
        headerShadowVisible: false,
        headerTitleStyle: { fontFamily: fonts.serif },
        headerStyle: { backgroundColor: palette.background },
        tabBarActiveTintColor: palette.primary,
        tabBarInactiveTintColor: palette.mutedForeground,
        tabBarStyle: { backgroundColor: palette.card, borderTopColor: palette.border },
        tabBarLabelStyle: { fontFamily: fonts.medium, fontSize: 12 },
        sceneStyle: { backgroundColor: palette.background },
      }}
    >
      <Tabs.Screen name="index" options={{ title: "Overview", tabBarIcon: tabIcon("home"), headerRight: scanButton }} />
      <Tabs.Screen
        name="transactions"
        options={{ title: "Entries", tabBarIcon: tabIcon("receipt-long"), headerRight: scanButton }}
      />
      <Tabs.Screen name="reports" options={{ title: "Reports", tabBarIcon: tabIcon("bar-chart") }} />
      <Tabs.Screen
        name="accounts"
        options={{
          title: "Accounts",
          tabBarIcon: tabIcon("account-balance-wallet"),
          headerRight: () => <IconButton icon="add" label="New account" onPress={() => router.push("/account/new")} />,
        }}
      />
      <Tabs.Screen name="more" options={{ title: "More", tabBarIcon: tabIcon("menu") }} />
    </Tabs>
  );
}
