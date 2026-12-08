import { DarkTheme, DefaultTheme, type Theme } from "expo-router";

// JS mirror of the CSS variables in global.css, for props that cannot take a className
// (icon colors, navigation theme, status bar, placeholder text).
export const palette = {
  light: {
    background: "#F7F4EE",
    card: "#FFFDF9",
    foreground: "#1F1D1A",
    muted: "#EFEAE1",
    mutedForeground: "#625D55",
    accent: "#E8E2D6",
    primary: "#2F6B4F",
    primaryForeground: "#FFFFFF",
    income: "#2F6B4F",
    expense: "#A3412F",
    border: "#DDD6CA",
    input: "#8A8378",
  },
  dark: {
    background: "#161513",
    card: "#22201D",
    foreground: "#ECE8E1",
    muted: "#2C2A26",
    mutedForeground: "#A39E94",
    accent: "#2F2C28",
    primary: "#7CB89A",
    primaryForeground: "#161513",
    income: "#7CB89A",
    expense: "#E08A78",
    border: "#3A3732",
    input: "#78726A",
  },
} as const;

export type ColorScheme = keyof typeof palette;
export type Palette = (typeof palette)[ColorScheme];

export const fonts = {
  regular: "IBMPlexSans_400Regular",
  medium: "IBMPlexSans_500Medium",
  semibold: "IBMPlexSans_600SemiBold",
  serif: "SourceSerif4_600SemiBold",
} as const;

export function navigationTheme(scheme: ColorScheme): Theme {
  const base = scheme === "dark" ? DarkTheme : DefaultTheme;
  const c = palette[scheme];
  return {
    ...base,
    colors: {
      ...base.colors,
      primary: c.primary,
      background: c.background,
      card: c.background,
      text: c.foreground,
      border: c.border,
      notification: c.expense,
    },
    fonts: {
      regular: { fontFamily: fonts.regular, fontWeight: "400" },
      medium: { fontFamily: fonts.medium, fontWeight: "500" },
      bold: { fontFamily: fonts.semibold, fontWeight: "600" },
      heavy: { fontFamily: fonts.semibold, fontWeight: "600" },
    },
  };
}
