import { useRouter } from "expo-router";
import { useMemo } from "react";
import { ScrollView, View } from "react-native";

import {
  AddFab,
  EmptyState,
  ErrorState,
  LoadingState,
  Screen,
  SectionHeader,
} from "@/components/common";
import { useAccounts } from "@/features/accounts/use-accounts";
import { BudgetRow } from "@/features/budgets/components/budget-row";
import { useBudgets } from "@/features/budgets/use-budgets";
import { RuleRow } from "@/features/recurring/components/rule-row";
import { useUpcomingRules } from "@/features/recurring/use-recurring";
import { TransactionRow } from "@/features/transactions/components/transaction-row";
import { useTransactions } from "@/features/transactions/use-transactions";
import { formatMonth, monthRange, startOfMonth } from "@/lib/dates";

import { MonthSummary } from "./month-summary";

export function OverviewScreen() {
  const router = useRouter();
  const month = useMemo(() => startOfMonth(new Date()), []);
  const range = useMemo(() => monthRange(month), [month]);

  const accounts = useAccounts(false);
  const monthRows = useTransactions({ range });
  const recent = useTransactions({ limit: 5 });
  const budgets = useBudgets(month);
  const upcoming = useUpcomingRules(3);

  if (accounts.isLoading || monthRows.isLoading)
    return <LoadingState label="Loading overview" />;
  if (accounts.error)
    return (
      <ErrorState
        title="Couldn't load your accounts"
        error={accounts.error}
        onRetry={accounts.reload}
      />
    );
  if (monthRows.error)
    return (
      <ErrorState
        title="Couldn't load this month"
        error={monthRows.error}
        onRetry={monthRows.reload}
      />
    );

  if (!accounts.data?.length) {
    return (
      <Screen>
        <EmptyState
          icon="account-balance-wallet"
          title="Start with an account"
          message="Add where your money lives, like a wallet or a bank account. Then record what you spend and earn."
          action={{
            label: "Add account",
            onPress: () => router.push("/account/new"),
          }}
        />
      </Screen>
    );
  }

  const closestBudgets = [...(budgets.data ?? [])]
    .sort((a, b) => b.spentMinor / b.amountMinor - a.spentMinor / a.amountMinor)
    .slice(0, 3);

  return (
    <View className="flex-1 bg-background">
      <ScrollView
        className="flex-1"
        contentContainerClassName="px-4 pt-3 pb-28"
      >
        <MonthSummary
          rows={monthRows.data ?? []}
          monthLabel={formatMonth(month)}
        />

        {closestBudgets.length ? (
          <>
            <SectionHeader
              title="Budgets"
              action={{
                label: "All budgets",
                onPress: () => router.push("/budgets"),
              }}
            />
            {closestBudgets.map((b) => (
              <BudgetRow key={b.id} budget={b} />
            ))}
          </>
        ) : null}

        {upcoming.data?.length ? (
          <>
            <SectionHeader
              title="Coming up"
              action={{
                label: "All recurring",
                onPress: () => router.push("/recurring"),
              }}
            />
            {upcoming.data.map((rule) => (
              <RuleRow key={rule.id} rule={rule} />
            ))}
          </>
        ) : null}

        <SectionHeader
          title="Latest entries"
          action={
            recent.data?.length
              ? {
                  label: "See all",
                  onPress: () => router.navigate("/transactions"),
                }
              : undefined
          }
        />
        {recent.data?.length ? (
          recent.data.map((t) => <TransactionRow key={t.id} item={t} />)
        ) : (
          <EmptyState
            compact
            icon="receipt-long"
            title="No entries yet"
            message="Tap Add entry to record your first expense or income."
          />
        )}
      </ScrollView>
      <AddFab
        label="Add entry"
        onPress={() => router.push("/transaction/new")}
      />
    </View>
  );
}
