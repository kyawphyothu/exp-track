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

// Forms rise like a sheet; Android ignores presentation alone.
const formSheet = { presentation: "modal", animation: "slide_from_bottom" } as const;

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
            animation: "slide_from_right",
            headerShadowVisible: false,
            headerTitleStyle: { fontFamily: fonts.regular },
            contentStyle: { backgroundColor: palette[scheme].background },
          }}
        >
          <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
          <Stack.Screen name="transaction/new" options={{ title: "New entry", ...formSheet }} />
          <Stack.Screen name="transaction/[id]" options={{ title: "Edit entry", ...formSheet }} />
          <Stack.Screen name="account/new" options={{ title: "New account", ...formSheet }} />
          <Stack.Screen name="account/[id]/index" options={{ title: "Account" }} />
          <Stack.Screen name="account/[id]/edit" options={{ title: "Edit account", ...formSheet }} />
          <Stack.Screen name="archived-accounts" options={{ title: "Archived accounts" }} />
          <Stack.Screen name="categories/index" options={{ title: "Categories" }} />
          <Stack.Screen name="categories/new" options={{ title: "New category", ...formSheet }} />
          <Stack.Screen name="categories/[id]" options={{ title: "Edit category", ...formSheet }} />
          <Stack.Screen name="budgets/index" options={{ title: "Budgets" }} />
          <Stack.Screen name="budgets/[id]" options={{ title: "Budget", ...formSheet }} />
          <Stack.Screen name="recurring/index" options={{ title: "Recurring" }} />
          <Stack.Screen name="recurring/new" options={{ title: "New recurring entry", ...formSheet }} />
          <Stack.Screen name="recurring/[id]" options={{ title: "Edit recurring entry", ...formSheet }} />
          <Stack.Screen name="currencies/index" options={{ title: "Currencies" }} />
          <Stack.Screen name="currencies/add" options={{ title: "Add currency", ...formSheet }} />
          <Stack.Screen name="backup" options={{ title: "Backup & export" }} />
          <Stack.Screen name="scan" options={{ title: "Scan receipt", ...formSheet }} />
          <Stack.Screen name="scan-settings" options={{ title: "Receipt scanning" }} />
          <Stack.Screen name="+not-found" options={{ title: "Not found" }} />
        </Stack>
        <StatusBar style={scheme === "dark" ? "light" : "dark"} />
      </ThemeProvider>
    </GluestackUIProvider>
  );
}
