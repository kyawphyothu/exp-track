import { View } from "react-native";

import { AmountText, AppText } from "@/components/common";
import { splitTotals } from "@/features/transactions/components/month-totals";
import type { TransactionView } from "@/features/transactions/queries";
import type { CurrencyInfo } from "@/features/accounts/queries";

import { spendingByCategory } from "../category-split";
import { SpendingDonut } from "./spending-donut";

type Line = { currency: CurrencyInfo; spent: number; earned: number };

function linesByCurrency(rows: TransactionView[]): Line[] {
  const { spent, earned } = splitTotals(rows);
  const map = new Map<number, Line>();
  for (const s of spent) map.set(s.currency.id, { currency: s.currency, spent: s.minor, earned: 0 });
  for (const e of earned) {
    const line = map.get(e.currency.id) ?? { currency: e.currency, spent: 0, earned: 0 };
    line.earned = e.minor;
    map.set(e.currency.id, line);
  }
  return [...map.values()].sort((a, b) => a.currency.code.localeCompare(b.currency.code));
}

/** The focal figure: what left your pockets this month, per currency, closed with the net. */
export function MonthSummary({ rows, monthLabel }: { rows: TransactionView[]; monthLabel: string }) {
  const lines = linesByCurrency(rows);
  if (lines.length === 0) {
    return (
      <AppText tone="muted" className="py-4">
        Nothing spent or earned yet in {monthLabel}.
      </AppText>
    );
  }
  return (
    <View>
      {lines.map((line, i) => (
        <View key={line.currency.id} className={`py-3 ${i < lines.length - 1 ? "border-b border-border" : ""}`}>
          <AppText variant="label" tone="muted">
            Spent in {monthLabel}
            {lines.length > 1 ? `, ${line.currency.code}` : ""}
          </AppText>
          <AmountText minor={line.spent} currency={line.currency} variant="display" />
          <View className="flex-row justify-between mt-2">
            <AppText tone="muted">Earned</AppText>
            <AmountText minor={line.earned} currency={line.currency} kind="income" />
          </View>
          <View className="flex-row justify-between items-center mt-1">
            <AppText tone="muted">Left over</AppText>
            <AmountText minor={line.earned - line.spent} currency={line.currency} signed variant="heading" />
          </View>
          <SpendingDonut slices={spendingByCategory(rows, line.currency.id)} currency={line.currency} />
        </View>
      ))}
    </View>
  );
}
