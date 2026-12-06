import { ActivityIndicator, View } from "react-native";

import { usePalette } from "@/theme/use-palette";

import { AppButton } from "./app-button";
import { AppText } from "./app-text";
import { Icon, type IconName } from "./icon";

type EmptyProps = {
  icon: IconName;
  title: string;
  message: string;
  action?: { label: string; onPress: () => void };
  compact?: boolean;
};

/** Says why there is nothing here and offers the one action that fills it. */
export function EmptyState({ icon, title, message, action, compact }: EmptyProps) {
  return (
    <View className={`items-center px-6 ${compact ? "py-6" : "py-14"}`}>
      <Icon name={icon} size={compact ? 28 : 36} color="mutedForeground" />
      <AppText variant="heading" align="center" className="mt-3">
        {title}
      </AppText>
      <AppText tone="muted" align="center" className="mt-1">
        {message}
      </AppText>
      {action ? (
        <AppButton label={action.label} onPress={action.onPress} variant="outline" className="mt-4" />
      ) : null}
    </View>
  );
}

export function LoadingState({ label }: { label: string }) {
  const palette = usePalette();
  return (
    <View className="flex-1 items-center justify-center py-14 bg-background" accessibilityLiveRegion="polite">
      <ActivityIndicator color={palette.primary} />
      <AppText tone="muted" className="mt-3">
        {label}
      </AppText>
    </View>
  );
}

type ErrorProps = {
  title: string;
  error: unknown;
  onRetry?: () => void;
  retryLabel?: string;
};

export function ErrorState({ title, error, onRetry, retryLabel = "Try again" }: ErrorProps) {
  const message = error instanceof Error ? error.message : String(error);
  return (
    <View className="flex-1 items-center justify-center px-6 py-14 bg-background" accessibilityLiveRegion="assertive">
      <Icon name="error-outline" size={36} color="expense" />
      <AppText variant="heading" align="center" className="mt-3">
        {title}
      </AppText>
      <AppText tone="muted" align="center" className="mt-1">
        {message}
      </AppText>
      {onRetry ? <AppButton label={retryLabel} onPress={onRetry} variant="outline" className="mt-4" /> : null}
    </View>
  );
}
