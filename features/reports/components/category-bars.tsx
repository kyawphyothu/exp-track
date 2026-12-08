import { View } from "react-native";

import { AmountText, AppText, IconTile, type IconName } from "@/components/common";
import type { MoneyFormat } from "@/lib/money";
import { formatMoney, share } from "@/lib/money";
import { categoryColor } from "@/theme/chart-colors";
import { useScheme } from "@/theme/use-palette";

import type { CategorySlice, ReportKind } from "../queries";

type Props = {
  slices: CategorySlice[];
  totalMinor: number;
  currency: MoneyFormat;
  kind: ReportKind;
};

/** One ruled row per category: name, amount, share, and a bar scaled to the largest category. */
export function CategoryBars({ slices, totalMinor, currency }: Props) {
  const scheme = useScheme();
  const largest = slices[0]?.totalMinor ?? 0;
  return (
    <View>
      {slices.map((slice, rank) => {
        const pct = Math.round(share(slice.totalMinor, totalMinor) * 100);
        const width = `${largest > 0 ? Math.max(2, Math.round((slice.totalMinor / largest) * 100)) : 0}%` as const;
        return (
          <View
            key={slice.categoryId ?? "none"}
            className="flex-row items-center py-3 border-b border-border"
            accessible
            accessibilityLabel={`${slice.name}: ${formatMoney(slice.totalMinor, currency)}, ${pct}% of the total`}
          >
            <IconTile icon={slice.icon as IconName} />
            <View className="flex-1 ml-3">
              <View className="flex-row items-center">
                <AppText className="flex-1" numberOfLines={1}>
                  {slice.name}
                </AppText>
                <AmountText minor={slice.totalMinor} currency={currency} align="right" />
                <AppText variant="caption" tone="muted" numeric className="w-11 text-right">
                  {pct}%
                </AppText>
              </View>
              <View className="mt-2 h-2 rounded-full bg-muted overflow-hidden">
                <View className="h-full" style={{ width, backgroundColor: categoryColor(scheme, rank) }} />
              </View>
            </View>
          </View>
        );
      })}
    </View>
  );
}
