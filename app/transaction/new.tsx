import { useLocalSearchParams } from "expo-router";

import { TRANSACTION_KINDS, type TransactionKind } from "@/db/schema";
import { NewTransactionScreen } from "@/features/transactions/components/transaction-editor-screen";
import { parseId } from "@/lib/params";

type Params = {
  kind?: string;
  accountId?: string;
  toAccountId?: string;
  categoryId?: string;
  amount?: string;
  occurredAt?: string;
  note?: string;
  source?: string;
};

export default function NewTransactionRoute() {
  const params = useLocalSearchParams<Params>();
  const kind = TRANSACTION_KINDS.find((k): k is TransactionKind => k === params.kind);
  const occurredAt = Number(params.occurredAt);
  return (
    <NewTransactionScreen
      params={{
        kind,
        accountId: parseId(params.accountId) ?? undefined,
        toAccountId: parseId(params.toAccountId) ?? undefined,
        categoryId: parseId(params.categoryId) ?? undefined,
        amount: params.amount,
        occurredAt: Number.isFinite(occurredAt) && occurredAt > 0 ? new Date(occurredAt) : undefined,
        note: params.note,
        fromScan: params.source === "scan",
      }}
    />
  );
}
