import { useRouter } from "expo-router";
import { Pressable, View } from "react-native";

import { AppText, IconTile, ProgressBar, type IconName } from "@/components/common";
import { formatMoney, share } from "@/lib/money";

import type { BudgetView } from "../queries";

export function BudgetRow({ budget }: { budget: BudgetView }) {
  const router = useRouter();
  const ratio = budget.amountMinor > 0 ? budget.spentMinor / budget.amountMinor : 0;
  const left = budget.amountMinor - budget.spentMinor;
  const spentText = formatMoney(budget.spentMinor, budget.currency);
  const limitText = formatMoney(budget.amountMinor, budget.currency);
  const status =
    left >= 0 ? `${formatMoney(left, budget.currency)} left` : `${formatMoney(-left, budget.currency)} over`;

  return (
    <Pressable
      onPress={() =>
        router.push({
          pathname: "/budgets/[id]",
          params: { id: String(budget.id) },
        })
      }
      accessibilityRole="button"
      accessibilityLabel={`${budget.category.name} budget: ${spentText} of ${limitText} spent, ${status}`}
      accessibilityHint="Edit or remove this budget"
      className="-mx-4 px-4 active:bg-accent"
    >
      <View className="flex-row items-center py-3 border-b border-border">
        <IconTile icon={budget.category.icon as IconName} />
        <View className="flex-1 ml-3">
          <View className="flex-row items-center mb-2">
            <AppText className="flex-1" numberOfLines={1}>
              {budget.category.name}
            </AppText>
            <AppText variant="label" tone={left < 0 ? "expense" : "muted"} numeric>
              {status}
            </AppText>
          </View>
          <ProgressBar
            value={ratio}
            accessibilityLabel={`${Math.round(share(budget.spentMinor, budget.amountMinor) * 100)}% used`}
          />
          <AppText variant="caption" tone="muted" className="mt-1" numeric>
            {spentText} of {limitText}
          </AppText>
        </View>
      </View>
    </Pressable>
  );
}
