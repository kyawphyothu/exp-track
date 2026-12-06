import { View } from "react-native";

import { AmountText, AppText, Icon, type IconName } from "@/components/common";
import type { MoneyFormat } from "@/lib/money";
import { formatMoney, share } from "@/lib/money";

import type { CategorySlice, ReportKind } from "../queries";

type Props = {
  slices: CategorySlice[];
  totalMinor: number;
  currency: MoneyFormat;
  kind: ReportKind;
};

/** One ruled row per category: name, amount, share, and a bar scaled to the largest category. */
export function CategoryBars({ slices, totalMinor, currency, kind }: Props) {
  const largest = slices[0]?.totalMinor ?? 0;
  return (
    <View>
      {slices.map((slice) => {
        const pct = Math.round(share(slice.totalMinor, totalMinor) * 100);
        const width = `${largest > 0 ? Math.max(2, Math.round((slice.totalMinor / largest) * 100)) : 0}%` as const;
        return (
          <View
            key={slice.categoryId ?? "none"}
            className="py-3 border-b border-border"
            accessible
            accessibilityLabel={`${slice.name}: ${formatMoney(slice.totalMinor, currency)}, ${pct}% of the total`}
          >
            <View className="flex-row items-center">
              <Icon name={slice.icon as IconName} size={20} color="mutedForeground" />
              <AppText className="flex-1 ml-2" numberOfLines={1}>
                {slice.name}
              </AppText>
              <AmountText minor={slice.totalMinor} currency={currency} align="right" />
              <AppText variant="caption" tone="muted" numeric className="w-11 text-right">
                {pct}%
              </AppText>
            </View>
            <View className="mt-2 h-2 rounded-full bg-muted overflow-hidden">
              <View className={`h-full ${kind === "expense" ? "bg-expense" : "bg-income"}`} style={{ width }} />
            </View>
          </View>
        );
      })}
    </View>
  );
}
