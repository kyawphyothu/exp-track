import { View } from "react-native";

type Props = {
  /** Fraction used; values above 1 render full in the expense color. */
  value: number;
  accessibilityLabel: string;
};

export function ProgressBar({ value, accessibilityLabel }: Props) {
  const over = value > 1;
  const width = `${Math.round(Math.min(1, Math.max(0, value)) * 100)}%` as const;
  return (
    <View
      className="h-2 w-full rounded-full bg-muted overflow-hidden"
      accessibilityRole="progressbar"
      accessibilityLabel={accessibilityLabel}
      accessibilityValue={{ min: 0, max: 100, now: Math.round(Math.min(value, 1) * 100) }}
    >
      <View
        className={`h-full ${over ? "bg-expense" : value > 0.85 ? "bg-foreground" : "bg-primary"}`}
        style={{ width }}
      />
    </View>
  );
}
