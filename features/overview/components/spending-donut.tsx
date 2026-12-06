import { View } from "react-native";
import Svg, { Circle, G } from "react-native-svg";

import { AppText } from "@/components/common";
import { formatMoney, type MoneyFormat } from "@/lib/money";
import { chartPalette } from "@/theme/tokens";
import { useScheme } from "@/theme/use-palette";

import { percentLabel, type CategorySpend } from "../category-split";

const SIZE = 120;
const STROKE = 16;
const RADIUS = (SIZE - STROKE) / 2;
const CIRCUMFERENCE = 2 * Math.PI * RADIUS;
// Background-colored gap between segments, so neighbors never touch.
const GAP = 2;

type Props = { slices: CategorySpend[]; currency: MoneyFormat };

/** Where this month's money went, as a ring with a named legend; percentages are printed so color is never the only cue. */
export function SpendingDonut({ slices, currency }: Props) {
  const scheme = useScheme();
  const hues = chartPalette[scheme];
  const total = slices.reduce((sum, s) => sum + s.minor, 0);
  if (total <= 0) return null;

  const colorOf = (slice: CategorySpend, i: number) =>
    slice.other ? hues[hues.length - 1] : hues[i % (hues.length - 1)];
  const gap = slices.length > 1 ? GAP : 0;
  const lengths = slices.map((slice) => (slice.minor / total) * CIRCUMFERENCE);
  const arcs = slices.map((slice, i) => ({
    key: slice.key,
    color: colorOf(slice, i),
    offset: -lengths.slice(0, i).reduce((sum, l) => sum + l, 0),
    length: Math.max(0, lengths[i] - gap),
  }));

  const summary = slices
    .map((s) => `${s.name} ${formatMoney(s.minor, currency)}, ${percentLabel(s.minor, total)}`)
    .join("; ");

  return (
    <View
      className="flex-row items-center gap-5 mt-4"
      accessible
      accessibilityLabel={`Spending by category: ${summary}`}
    >
      <Svg width={SIZE} height={SIZE}>
        <G rotation={-90} origin={`${SIZE / 2}, ${SIZE / 2}`}>
          {arcs.map((arc) =>
            arc.length > 0 ? (
              <Circle
                key={arc.key}
                cx={SIZE / 2}
                cy={SIZE / 2}
                r={RADIUS}
                stroke={arc.color}
                strokeWidth={STROKE}
                strokeDasharray={`${arc.length} ${CIRCUMFERENCE - arc.length}`}
                strokeDashoffset={arc.offset}
                fill="none"
              />
            ) : null,
          )}
        </G>
      </Svg>
      <View className="flex-1 gap-1.5">
        {slices.map((slice, i) => (
          <View key={slice.key} className="flex-row items-center gap-2">
            <View className="w-2.5 h-2.5 rounded-sm" style={{ backgroundColor: colorOf(slice, i) }} />
            <AppText variant="caption" className="flex-1" numberOfLines={1}>
              {slice.name}
            </AppText>
            <AppText variant="caption" tone="muted" numeric>
              {percentLabel(slice.minor, total)}
            </AppText>
          </View>
        ))}
      </View>
    </View>
  );
}
