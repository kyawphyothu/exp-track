import { View } from "react-native";

import type { MoneyFormat } from "@/lib/money";

import { AmountText } from "./amount-text";
import { AppText } from "./app-text";

type Props = {
  label: string;
  minor: number;
  currency: MoneyFormat;
  emphasis?: boolean;
};

/** A ledger total: label on the left, amount on the right. */
export function TotalRow({ label, minor, currency, emphasis }: Props) {
  return (
    <View className="flex-row items-center justify-between py-2" accessible>
      <AppText variant={emphasis ? "heading" : "label"} tone={emphasis ? "default" : "muted"}>
        {label}
      </AppText>
      <AmountText minor={minor} currency={currency} signed variant={emphasis ? "title" : "heading"} />
    </View>
  );
}
