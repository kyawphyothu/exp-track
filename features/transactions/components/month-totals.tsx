import { View } from "react-native";

import { AmountText, AppText } from "@/components/common";

import { sumByCurrency, type CurrencyAmount } from "../grouping";
import type { TransactionView } from "../queries";

export function splitTotals(rows: TransactionView[]) {
  const spent: CurrencyAmount[] = [];
  const earned: CurrencyAmount[] = [];
  for (const t of rows) {
    if (t.kind === "expense") spent.push({ currency: t.currency, minor: t.amountMinor });
    if (t.kind === "income") earned.push({ currency: t.currency, minor: t.amountMinor });
  }
  return { spent: sumByCurrency(spent), earned: sumByCurrency(earned) };
}

/** Spent and earned columns for the visible rows, one line per currency. */
export function MonthTotals({ rows }: { rows: TransactionView[] }) {
  const { spent, earned } = splitTotals(rows);
  if (!spent.length && !earned.length) return null;
  return (
    <View className="flex-row gap-4 py-3">
      <Column label="Spent" amounts={spent} kind="expense" />
      <Column label="Earned" amounts={earned} kind="income" />
    </View>
  );
}

function Column({ label, amounts, kind }: { label: string; amounts: CurrencyAmount[]; kind: "income" | "expense" }) {
  return (
    <View className="flex-1">
      <AppText variant="caption" tone="muted">
        {label}
      </AppText>
      {amounts.length ? (
        amounts.map((a) => (
          <AmountText key={a.currency.id} minor={a.minor} currency={a.currency} kind={kind} variant="heading" />
        ))
      ) : (
        <AppText variant="heading" tone="muted">
          None
        </AppText>
      )}
    </View>
  );
}
