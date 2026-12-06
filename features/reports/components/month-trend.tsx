import { View } from "react-native";

import { AppText } from "@/components/common";
import { formatShortMonth, isSameMonth } from "@/lib/dates";
import { formatMoney, type MoneyFormat } from "@/lib/money";

import type { MonthFlow } from "../queries";

function Bar({ value, max, className }: { value: number; max: number; className: string }) {
  const width = `${max > 0 ? Math.round((value / max) * 100) : 0}%` as const;
  return (
    <View className="h-2 rounded-full bg-muted overflow-hidden">
      <View className={`h-full ${className}`} style={{ width }} />
    </View>
  );
}

/** Earned over spent per month; numbers are printed so the bars are never the only signal. */
export function MonthTrend({ flows, currency, selected }: { flows: MonthFlow[]; currency: MoneyFormat; selected: Date }) {
  const max = Math.max(0, ...flows.flatMap((f) => [f.earnedMinor, f.spentMinor]));
  return (
    <View>
      <View className="flex-row justify-end gap-4 pb-1">
        <AppText variant="caption" tone="income">
          Top bar: earned
        </AppText>
        <AppText variant="caption" tone="expense">
          Bottom bar: spent
        </AppText>
      </View>
      {flows.map((f) => {
        const earned = formatMoney(f.earnedMinor, currency);
        const spent = formatMoney(f.spentMinor, currency);
        const current = isSameMonth(f.month, selected);
        return (
          <View
            key={f.month.getTime()}
            className="flex-row items-center py-2 border-b border-border"
            accessible
            accessibilityLabel={`${formatShortMonth(f.month)}: earned ${earned}, spent ${spent}`}
          >
            <AppText variant="label" tone={current ? "default" : "muted"} className="w-16">
              {formatShortMonth(f.month)}
            </AppText>
            <View className="flex-1 gap-1">
              <Bar value={f.earnedMinor} max={max} className="bg-income" />
              <Bar value={f.spentMinor} max={max} className="bg-expense" />
            </View>
            <View className="w-28 items-end">
              <AppText variant="caption" tone="income" numeric numberOfLines={1}>
                {earned}
              </AppText>
              <AppText variant="caption" tone="expense" numeric numberOfLines={1}>
                {spent}
              </AppText>
            </View>
          </View>
        );
      })}
    </View>
  );
}
