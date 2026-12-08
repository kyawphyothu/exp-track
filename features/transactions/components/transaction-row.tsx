import { useRouter } from "expo-router";

import { AmountText, ListRow, type IconName } from "@/components/common";
import { formatMoney } from "@/lib/money";

import type { TransactionView } from "../queries";

type Props = {
  item: TransactionView;
  /** In an account's history, transfers read as money in or out of that account. */
  perspectiveAccountId?: number;
};

function describe(item: TransactionView, perspectiveAccountId?: number) {
  if (item.kind !== "transfer") {
    const title = item.category?.name ?? "Uncategorized";
    const subtitle = [item.account.name, item.note].filter(Boolean).join(" · ");
    return { title, subtitle, icon: (item.category?.icon ?? "label") as IconName };
  }
  const to = item.toAccount?.name ?? "deleted account";
  let title = "Transfer";
  if (perspectiveAccountId === item.account.id) title = `Transfer to ${to}`;
  else if (perspectiveAccountId === item.toAccount?.id) title = `Transfer from ${item.account.name}`;
  const route = perspectiveAccountId ? null : `${item.account.name} → ${to}`;
  return { title, subtitle: [route, item.note].filter(Boolean).join(" · "), icon: "swap-horiz" as IconName };
}

export function TransactionRow({ item, perspectiveAccountId }: Props) {
  const router = useRouter();
  const { title, subtitle, icon } = describe(item, perspectiveAccountId);

  let amount = <AmountText minor={item.amountMinor} currency={item.currency} kind={item.kind} align="right" />;
  let spoken = `${item.kind} ${formatMoney(item.amountMinor, item.currency)}`;
  if (item.kind === "transfer" && perspectiveAccountId) {
    const incoming = item.toAccount?.id === perspectiveAccountId && item.toCurrency;
    const minor = incoming ? (item.toAmountMinor ?? item.amountMinor) : item.amountMinor;
    const currency = incoming && item.toCurrency ? item.toCurrency : item.currency;
    amount = <AmountText minor={minor} currency={currency} kind={incoming ? "income" : "expense"} align="right" />;
    spoken = `${incoming ? "in" : "out"} ${formatMoney(minor, currency)}`;
  }

  return (
    <ListRow
      title={title}
      subtitle={subtitle || undefined}
      icon={icon}
      trailing={amount}
      onPress={() => router.push({ pathname: "/transaction/[id]", params: { id: String(item.id) } })}
      accessibilityLabel={`${title}, ${spoken}${subtitle ? `, ${subtitle}` : ""}`}
      accessibilityHint="Opens the entry to edit or delete"
    />
  );
}
