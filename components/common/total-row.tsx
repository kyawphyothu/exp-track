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

/** A ledger total: amount closed off with the accountant's double rule. */
export function TotalRow({ label, minor, currency, emphasis }: Props) {
  return (
    <View className="flex-row items-center justify-between py-2" accessible>
      <AppText variant={emphasis ? "heading" : "label"} tone={emphasis ? "default" : "muted"}>
        {label}
      </AppText>
      <View className="items-end">
        <AmountText
          minor={minor}
          currency={currency}
          signed
          variant={emphasis ? "title" : "heading"}
        />
        <DoubleRule />
      </View>
    </View>
  );
}

export function DoubleRule() {
  return (
    <View className="self-stretch mt-1" accessibilityElementsHidden importantForAccessibility="no">
      <View className="h-px bg-foreground" />
      <View className="h-px bg-foreground mt-[2px]" />
    </View>
  );
}
