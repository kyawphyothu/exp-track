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

import { form, fromParams, headerAction, page, paramString } from "@/components/navigation/screen-options";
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
            animation: "slide_from_right",
            headerShadowVisible: false,
            headerTitleStyle: { fontFamily: fonts.regular },
            contentStyle: { backgroundColor: palette[scheme].background },
          }}
        >
          <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
          <Stack.Screen name="transaction/new" options={form("New entry")} />
          <Stack.Screen name="transaction/[id]" options={form("Edit entry")} />
          <Stack.Screen name="account/new" options={form("New account")} />
          <Stack.Screen
            name="account/[id]/index"
            options={fromParams((params) =>
              page(
                paramString(params, "title") ?? "Account",
                headerAction("edit", "Edit account", {
                  pathname: "/account/[id]/edit",
                  params: { id: paramString(params, "id") ?? "" },
                }),
              ),
            )}
          />
          <Stack.Screen name="account/[id]/edit" options={form("Edit account")} />
          <Stack.Screen name="archived-accounts" options={page("Archived accounts")} />
          <Stack.Screen name="categories/index" options={page("Categories")} />
          <Stack.Screen name="categories/new" options={form("New category")} />
          <Stack.Screen
            name="categories/[id]"
            options={fromParams((params) => form(paramString(params, "title") ?? "Edit category"))}
          />
          <Stack.Screen
            name="budgets/index"
            options={page(
              "Budgets",
              headerAction("add", "New budget", { pathname: "/budgets/[id]", params: { id: "new" } }),
            )}
          />
          <Stack.Screen
            name="budgets/[id]"
            options={fromParams((params) => form(paramString(params, "id") === "new" ? "New budget" : "Edit budget"))}
          />
          <Stack.Screen
            name="recurring/index"
            options={page("Recurring", headerAction("add", "New recurring entry", "/recurring/new"))}
          />
          <Stack.Screen name="recurring/new" options={form("New recurring entry")} />
          <Stack.Screen name="recurring/[id]" options={form("Edit recurring entry")} />
          <Stack.Screen name="currencies/index" options={page("Currencies")} />
          <Stack.Screen name="currencies/add" options={form("Add currency")} />
          <Stack.Screen name="backup" options={page("Backup & export")} />
          <Stack.Screen name="scan" options={form("Scan receipt")} />
          <Stack.Screen name="scan-settings" options={page("Receipt scanning")} />
          <Stack.Screen name="+not-found" options={page("Not found")} />
        </Stack>
        <StatusBar style={scheme === "dark" ? "light" : "dark"} />
      </ThemeProvider>
    </GluestackUIProvider>
  );
}
