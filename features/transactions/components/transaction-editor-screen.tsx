import { Stack, useRouter } from "expo-router";
import { useState } from "react";
import { View } from "react-native";

import { AppButton, ConfirmDialog, ErrorState, LoadingState, Screen } from "@/components/common";
import type { TransactionKind } from "@/db/schema";
import { errorMessage } from "@/lib/errors";
import { minorToInput } from "@/lib/money";
import { notify } from "@/lib/notify";

import { deleteTransaction, saveTransaction } from "../mutations";
import type { TransactionFormValues } from "../schema";
import { useTransaction } from "../use-transactions";
import { TransactionForm } from "./transaction-form";

export type NewTransactionParams = {
  kind?: TransactionKind;
  accountId?: number;
  toAccountId?: number;
  amount?: string;
};

export function NewTransactionScreen({ params }: { params: NewTransactionParams }) {
  const router = useRouter();
  const initial: TransactionFormValues = {
    kind: params.kind ?? "expense",
    amount: params.amount ?? "",
    accountId: params.accountId ?? null,
    categoryId: null,
    toAccountId: params.toAccountId ?? null,
    toAmount: "",
    occurredAt: new Date(),
    note: "",
  };
  return (
    <Screen scroll>
      <TransactionForm
        initial={initial}
        submitLabel="Save entry"
        onSubmit={async (values) => {
          await saveTransaction(values);
          notify("Entry saved");
          router.back();
        }}
      />
    </Screen>
  );
}

export function EditTransactionScreen({ id }: { id: number }) {
  const router = useRouter();
  const { data, error, isLoading, reload } = useTransaction(id);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [busy, setBusy] = useState(false);

  if (isLoading) return <LoadingState label="Loading entry" />;
  if (error) return <ErrorState title="Couldn't load this entry" error={error} onRetry={reload} />;
  if (!data) return <ErrorState title="Entry not found" error="It may have been deleted." onRetry={() => router.back()} retryLabel="Go back" />;

  const initial: TransactionFormValues = {
    kind: data.kind,
    amount: minorToInput(data.amountMinor, data.currency.decimals),
    accountId: data.account.id,
    categoryId: data.category?.id ?? null,
    toAccountId: data.toAccount?.id ?? null,
    toAmount:
      data.toAmountMinor != null && data.toCurrency ? minorToInput(data.toAmountMinor, data.toCurrency.decimals) : "",
    occurredAt: data.occurredAt,
    note: data.note ?? "",
  };

  const remove = async () => {
    setBusy(true);
    try {
      await deleteTransaction(id);
      notify("Entry deleted");
      router.back();
    } catch (e) {
      notify(errorMessage(e));
      setBusy(false);
      setConfirmDelete(false);
    }
  };

  return (
    <Screen scroll>
      <Stack.Screen options={{ title: "Edit entry" }} />
      <TransactionForm
        initial={initial}
        submitLabel="Save changes"
        onSubmit={async (values) => {
          await saveTransaction(values, id);
          notify("Entry updated");
          router.back();
        }}
        footer={
          <View className="mt-3">
            <AppButton label="Delete entry" variant="ghost" icon="delete-outline" onPress={() => setConfirmDelete(true)} />
          </View>
        }
      />
      <ConfirmDialog
        open={confirmDelete}
        title="Delete this entry?"
        message="Account balances and reports update right away. This cannot be undone."
        confirmLabel="Delete"
        destructive
        busy={busy}
        onConfirm={remove}
        onCancel={() => setConfirmDelete(false)}
      />
    </Screen>
  );
}
