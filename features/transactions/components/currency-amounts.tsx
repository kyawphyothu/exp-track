import { View } from "react-native";

import { AmountText, type TextVariant } from "@/components/common";

import type { CurrencyAmount } from "../grouping";

type Props = {
  amounts: CurrencyAmount[];
  variant?: TextVariant;
};

/** One figure per currency, stacked; amounts in different currencies are never added together. */
export function CurrencyAmounts({ amounts, variant = "caption" }: Props) {
  return (
    <View className="items-end">
      {amounts.map((a) => (
        <AmountText key={a.currency.id} minor={a.minor} currency={a.currency} signed variant={variant} align="right" />
      ))}
    </View>
  );
}
