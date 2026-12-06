import { Stack, useRouter } from "expo-router";
import { useState } from "react";
import { View } from "react-native";

import {
  AddFab,
  AppButton,
  AppText,
  ConfirmDialog,
  EmptyState,
  ErrorState,
  IconButton,
  LoadingState,
  Screen,
  AmountText,
} from "@/components/common";
import { useTransactions } from "@/features/transactions/use-transactions";
import { TransactionList } from "@/features/transactions/components/transaction-list";
import { errorMessage } from "@/lib/errors";
import { minorToInput } from "@/lib/money";
import { notify } from "@/lib/notify";

import { ACCOUNT_TYPE_META } from "../account-types";
import { archiveAccount, deleteAccount, restoreAccount } from "../mutations";
import { useAccount } from "../use-accounts";

export function AccountDetailScreen({ id }: { id: number }) {
  const router = useRouter();
  const { data: account, error, isLoading, reload } = useAccount(id);
  const history = useTransactions({ accountId: id, limit: 200 });
  const [confirm, setConfirm] = useState<"archive" | "delete" | null>(null);
  const [busy, setBusy] = useState(false);

  if (isLoading) return <LoadingState label="Loading account" />;
  if (error) return <ErrorState title="Couldn't load this account" error={error} onRetry={reload} />;
  if (!account)
    return (
      <ErrorState
        title="Account not found"
        error="It may have been deleted."
        onRetry={() => router.back()}
        retryLabel="Go back"
      />
    );

  const hasMoney = account.balanceMinor !== 0;
  const isArchived = !!account.archivedAt;

  const run = async (action: () => Promise<void>, done: string, leave: boolean) => {
    setBusy(true);
    try {
      await action();
      notify(done);
      if (leave) router.back();
    } catch (e) {
      notify(errorMessage(e));
    } finally {
      setBusy(false);
      setConfirm(null);
    }
  };

  const moveBalanceOut = () =>
    router.push({
      pathname: "/transaction/new",
      params: {
        kind: "transfer",
        accountId: String(id),
        amount: minorToInput(Math.abs(account.balanceMinor), account.currency.decimals),
      },
    });

  const header = (
    <View className="pt-4">
      <AppText variant="caption" tone="muted">
        {ACCOUNT_TYPE_META[account.type].label} · {account.currency.code}
        {isArchived ? " · Archived" : ""}
      </AppText>
      <AmountText minor={account.balanceMinor} currency={account.currency} signed variant="display" className="mt-1" />
      {account.note ? (
        <AppText tone="muted" className="mt-3">
          {account.note}
        </AppText>
      ) : null}

      <View className="mt-5 gap-3">
        {isArchived ? (
          <AppButton
            label="Restore account"
            icon="unarchive"
            variant="outline"
            onPress={() => run(() => restoreAccount(id), "Account restored", false)}
          />
        ) : hasMoney ? (
          <View>
            <AppText variant="caption" tone="muted" className="mb-2">
              Archiving needs a zero balance. Move what is left to another account first.
            </AppText>
            <AppButton
              label="Transfer remaining balance"
              icon="swap-horiz"
              variant="outline"
              onPress={moveBalanceOut}
            />
          </View>
        ) : (
          <AppButton label="Archive account" icon="archive" variant="outline" onPress={() => setConfirm("archive")} />
        )}
        {(history.data?.length ?? 0) === 0 ? (
          <AppButton
            label="Delete account"
            icon="delete-outline"
            variant="ghost"
            onPress={() => setConfirm("delete")}
          />
        ) : null}
      </View>

      <AppText variant="heading" className="pt-6" accessibilityRole="header">
        History
      </AppText>
    </View>
  );

  return (
    <Screen>
      <Stack.Screen
        options={{
          title: account.name,
          headerRight: () => (
            <IconButton
              icon="edit"
              label="Edit account"
              onPress={() => router.push({ pathname: "/account/[id]/edit", params: { id: String(id) } })}
            />
          ),
        }}
      />
      <TransactionList
        rows={history.data ?? []}
        perspectiveAccountId={id}
        header={header}
        withFab={!isArchived}
        empty={
          history.isLoading ? (
            <LoadingState label="Loading history" />
          ) : (
            <EmptyState
              compact
              icon="receipt-long"
              title="No entries yet"
              message="Entries in this account show up here."
            />
          )
        }
      />
      {isArchived ? null : (
        <AddFab
          label="Add entry"
          onPress={() => router.push({ pathname: "/transaction/new", params: { accountId: String(id) } })}
        />
      )}
      <ConfirmDialog
        open={confirm === "archive"}
        title={`Archive ${account.name}?`}
        message="It disappears from pickers and totals. Its history stays in reports, and you can restore it later."
        confirmLabel="Archive"
        busy={busy}
        onConfirm={() => run(() => archiveAccount(id), "Account archived", true)}
        onCancel={() => setConfirm(null)}
      />
      <ConfirmDialog
        open={confirm === "delete"}
        title={`Delete ${account.name}?`}
        message="The account has no entries, so nothing else changes. This cannot be undone."
        confirmLabel="Delete"
        destructive
        busy={busy}
        onConfirm={() => run(() => deleteAccount(id), "Account deleted", true)}
        onCancel={() => setConfirm(null)}
      />
    </Screen>
  );
}
