import { Stack, useRouter } from "expo-router";
import { useState } from "react";
import { View } from "react-native";

import { AppButton, AppText, ConfirmDialog, ErrorState, Icon, LoadingState, Screen } from "@/components/common";
import type { TransactionKind } from "@/db/schema";
import { useAccounts } from "@/features/accounts/use-accounts";
import { pickDefault } from "@/features/settings/default-currency";
import { useDefaultCurrencyCode } from "@/features/settings/use-default-currency";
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
  categoryId?: number;
  amount?: string;
  occurredAt?: Date;
  note?: string;
  /** Shows a reminder to check values the receipt scanner filled in. */
  fromScan?: boolean;
};

export function NewTransactionScreen({ params }: { params: NewTransactionParams }) {
  const router = useRouter();
  const accounts = useAccounts(false);
  const defaultCode = useDefaultCurrencyCode();
  // The form reads its starting values once, so wait for the default account before showing it.
  if (!params.accountId && (accounts.isLoading || defaultCode.isLoading))
    return <LoadingState label="Loading accounts" />;

  const defaultAccount = pickDefault(accounts.data ?? [], defaultCode.data, (a) => a.currency.code);
  const initial: TransactionFormValues = {
    kind: params.kind ?? "expense",
    amount: params.amount ?? "",
    accountId: params.accountId ?? defaultAccount?.id ?? null,
    categoryId: params.categoryId ?? null,
    toAccountId: params.toAccountId ?? null,
    toAmount: "",
    occurredAt: params.occurredAt ?? new Date(),
    note: params.note ?? "",
  };
  return (
    <Screen scroll>
      {params.fromScan ? (
        <View className="flex-row items-center gap-2 pt-4 pb-3" accessibilityLiveRegion="polite">
          <Icon name="document-scanner" size={18} color="mutedForeground" />
          <AppText tone="muted" variant="caption" className="flex-1">
            Filled in from your photo. Check the amount before saving.
          </AppText>
        </View>
      ) : null}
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
  if (!data)
    return (
      <ErrorState
        title="Entry not found"
        error="It may have been deleted."
        onRetry={() => router.back()}
        retryLabel="Go back"
      />
    );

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
            <AppButton
              label="Delete entry"
              variant="ghost"
              icon="delete-outline"
              onPress={() => setConfirmDelete(true)}
            />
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
