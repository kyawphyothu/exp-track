import type { IconName } from "@/components/common";
import type { AccountType } from "@/db/schema";

export const ACCOUNT_TYPE_META: Record<AccountType, { label: string; plural: string; icon: IconName }> = {
  cash: { label: "Cash", plural: "Cash", icon: "payments" },
  bank: { label: "Bank account", plural: "Bank accounts", icon: "account-balance" },
  card: { label: "Credit card", plural: "Credit cards", icon: "credit-card" },
  ewallet: { label: "E-wallet", plural: "E-wallets", icon: "account-balance-wallet" },
  savings: { label: "Savings", plural: "Savings", icon: "savings" },
  other: { label: "Other", plural: "Other", icon: "folder-open" },
};
