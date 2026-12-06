import "../global.css";

import {
  IBMPlexSans_400Regular,
  IBMPlexSans_500Medium,
  IBMPlexSans_600SemiBold,
  useFonts,
} from "@expo-google-fonts/ibm-plex-sans";
import { SourceSerif4_600SemiBold } from "@expo-google-fonts/source-serif-4";
import { Stack, ThemeProvider } from "expo-router";
import * as SplashScreen from "expo-splash-screen";
import { StatusBar } from "expo-status-bar";
import { useEffect } from "react";

import { GluestackUIProvider } from "@/components/ui/gluestack-ui-provider";
import { DatabaseProvider } from "@/db/database-provider";
import { useRecurringRunner } from "@/features/recurring/use-recurring-runner";
import { useThemePreference } from "@/features/settings/use-theme-preference";
import { fonts, navigationTheme, palette } from "@/theme/tokens";
import { useScheme } from "@/theme/use-palette";

SplashScreen.preventAutoHideAsync();

export default function RootLayout() {
  const [loaded, error] = useFonts({
    IBMPlexSans_400Regular,
    IBMPlexSans_500Medium,
    IBMPlexSans_600SemiBold,
    SourceSerif4_600SemiBold,
  });

  useEffect(() => {
    if (loaded || error) SplashScreen.hideAsync();
  }, [loaded, error]);

  // A font failure falls back to the system font rather than blocking the app.
  if (!loaded && !error) return null;

  return (
    <DatabaseProvider>
      <App />
    </DatabaseProvider>
  );
}

function App() {
  const preference = useThemePreference();
  const scheme = useScheme();
  useRecurringRunner();

  return (
    <GluestackUIProvider mode={preference}>
      <ThemeProvider value={navigationTheme(scheme)}>
        <Stack
          screenOptions={{
            headerShadowVisible: false,
            headerTitleStyle: { fontFamily: fonts.serif },
            contentStyle: { backgroundColor: palette[scheme].background },
          }}
        >
          <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
          <Stack.Screen name="transaction/new" options={{ title: "New entry", presentation: "modal" }} />
          <Stack.Screen name="transaction/[id]" options={{ title: "Edit entry", presentation: "modal" }} />
          <Stack.Screen name="account/new" options={{ title: "New account", presentation: "modal" }} />
          <Stack.Screen name="account/[id]/index" options={{ title: "Account" }} />
          <Stack.Screen name="account/[id]/edit" options={{ title: "Edit account", presentation: "modal" }} />
          <Stack.Screen name="archived-accounts" options={{ title: "Archived accounts" }} />
          <Stack.Screen name="categories/index" options={{ title: "Categories" }} />
          <Stack.Screen name="categories/new" options={{ title: "New category", presentation: "modal" }} />
          <Stack.Screen name="categories/[id]" options={{ title: "Edit category", presentation: "modal" }} />
          <Stack.Screen name="budgets/index" options={{ title: "Budgets" }} />
          <Stack.Screen name="budgets/[id]" options={{ title: "Budget", presentation: "modal" }} />
          <Stack.Screen name="recurring/index" options={{ title: "Recurring" }} />
          <Stack.Screen name="recurring/new" options={{ title: "New recurring entry", presentation: "modal" }} />
          <Stack.Screen name="recurring/[id]" options={{ title: "Edit recurring entry", presentation: "modal" }} />
          <Stack.Screen name="currencies/index" options={{ title: "Currencies" }} />
          <Stack.Screen name="currencies/add" options={{ title: "Add currency", presentation: "modal" }} />
          <Stack.Screen name="backup" options={{ title: "Backup & export" }} />
          <Stack.Screen name="scan" options={{ title: "Scan receipt", presentation: "modal" }} />
          <Stack.Screen name="scan-settings" options={{ title: "Receipt scanning" }} />
          <Stack.Screen name="+not-found" options={{ title: "Not found" }} />
        </Stack>
        <StatusBar style={scheme === "dark" ? "light" : "dark"} />
      </ThemeProvider>
    </GluestackUIProvider>
  );
}
