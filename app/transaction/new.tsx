import { useLocalSearchParams } from "expo-router";

import { TRANSACTION_KINDS, type TransactionKind } from "@/db/schema";
import { NewTransactionScreen } from "@/features/transactions/components/transaction-editor-screen";
import { parseId } from "@/lib/params";

export default function NewTransactionRoute() {
  const params = useLocalSearchParams<{ kind?: string; accountId?: string; toAccountId?: string; amount?: string }>();
  const kind = TRANSACTION_KINDS.find((k): k is TransactionKind => k === params.kind);
  return (
    <NewTransactionScreen
      params={{
        kind,
        accountId: parseId(params.accountId) ?? undefined,
        toAccountId: parseId(params.toAccountId) ?? undefined,
        amount: params.amount,
      }}
    />
  );
}
