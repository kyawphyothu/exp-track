import type { ReactNode } from "react";
import { View } from "react-native";

import { AppText } from "./app-text";

type Props = {
  label: string;
  error?: string;
  hint?: string;
  children: ReactNode;
};

/** Visible label above the control; errors are text, never color alone. */
export function FormField({ label, error, hint, children }: Props) {
  return (
    <View className="mb-4">
      <AppText variant="label" className="mb-1.5">
        {label}
      </AppText>
      {children}
      {error ? (
        <AppText variant="caption" tone="expense" className="mt-1" accessibilityLiveRegion="polite">
          {error}
        </AppText>
      ) : hint ? (
        <AppText variant="caption" tone="muted" className="mt-1">
          {hint}
        </AppText>
      ) : null}
    </View>
  );
}
