import { forwardRef, type ComponentRef } from "react";
import { StyleSheet, Text, type TextProps, type TextStyle } from "react-native";

import { fonts } from "@/theme/tokens";

export type TextVariant = "display" | "title" | "heading" | "body" | "label" | "caption";
export type TextTone = "default" | "muted" | "income" | "expense" | "primary" | "onPrimary" | "inverse";

const toneClass: Record<TextTone, string> = {
  default: "text-foreground",
  muted: "text-muted-foreground",
  income: "text-income",
  expense: "text-expense",
  primary: "text-primary",
  onPrimary: "text-primary-foreground",
  inverse: "text-background",
};

export type AppTextProps = TextProps & {
  variant?: TextVariant;
  tone?: TextTone;
  /** Tabular figures so digits line up in columns. */
  numeric?: boolean;
  align?: TextStyle["textAlign"];
  className?: string;
};

export const AppText = forwardRef<ComponentRef<typeof Text>, AppTextProps>(function AppText(
  { variant = "body", tone = "default", numeric, align, className, style, ...props },
  ref,
) {
  return (
    <Text
      ref={ref}
      className={`${toneClass[tone]} ${className ?? ""}`}
      style={[
        styles[variant],
        numeric && styles.numeric,
        align ? { textAlign: align } : null,
        style,
      ]}
      maxFontSizeMultiplier={1.6}
      {...props}
    />
  );
});

const styles = StyleSheet.create({
  display: { fontFamily: fonts.serif, fontSize: 34, lineHeight: 40 },
  title: { fontFamily: fonts.serif, fontSize: 22, lineHeight: 28 },
  heading: { fontFamily: fonts.semibold, fontSize: 17, lineHeight: 24 },
  body: { fontFamily: fonts.regular, fontSize: 16, lineHeight: 22 },
  label: { fontFamily: fonts.medium, fontSize: 14, lineHeight: 20 },
  caption: { fontFamily: fonts.regular, fontSize: 13, lineHeight: 18 },
  numeric: { fontVariant: ["tabular-nums"] },
});
