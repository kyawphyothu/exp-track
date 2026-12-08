import { useRouter } from "expo-router";
import { useState } from "react";
import { ScrollView, View } from "react-native";

import {
  AddFab,
  Chip,
  EmptyState,
  ErrorState,
  FilterChip,
  LoadingState,
  MonthStepper,
  Screen,
  TextField,
  type IconName,
} from "@/components/common";
import type { TransactionKind } from "@/db/schema";
import { useAccounts } from "@/features/accounts/use-accounts";
import { useCategories } from "@/features/categories/use-categories";
import { monthRange, startOfMonth } from "@/lib/dates";

import { useTransactions } from "../use-transactions";
import { MonthTotals } from "./month-totals";
import { TransactionList } from "./transaction-list";

const KINDS: { value: TransactionKind; label: string }[] = [
  { value: "expense", label: "Expenses" },
  { value: "income", label: "Income" },
  { value: "transfer", label: "Transfers" },
];

export function TransactionsScreen() {
  const router = useRouter();
  const [month, setMonth] = useState(() => startOfMonth(new Date()));
  const [kind, setKind] = useState<TransactionKind | null>(null);
  const [accountId, setAccountId] = useState<number | null>(null);
  const [categoryId, setCategoryId] = useState<number | null>(null);
  const [search, setSearch] = useState("");

  const { data, error, isLoading, reload } = useTransactions({
    range: monthRange(month),
    kind: kind ?? undefined,
    accountId: accountId ?? undefined,
    categoryId: categoryId ?? undefined,
    search,
  });
  const { data: accounts } = useAccounts();
  const { data: categories } = useCategories(undefined, true);

  const filtered = kind !== null || accountId !== null || categoryId !== null || search.trim() !== "";
  const clearAll = () => {
    setKind(null);
    setAccountId(null);
    setCategoryId(null);
    setSearch("");
  };

  const header = (
    <View>
      <MonthStepper month={month} onChange={setMonth} />
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        className="-mx-4"
        contentContainerClassName="gap-2 py-2 px-4"
      >
        {KINDS.map((k) => (
          <Chip
            key={k.value}
            label={k.label}
            selected={kind === k.value}
            onPress={() => setKind(k.value)}
            onClear={() => setKind(null)}
          />
        ))}
        <FilterChip
          label="Account"
          value={accountId}
          options={(accounts ?? []).map((a) => ({ value: a.id, label: a.name }))}
          onChange={setAccountId}
        />
        <FilterChip
          label="Category"
          value={categoryId}
          options={(categories ?? []).map((c) => ({
            value: c.id,
            label: c.name,
            description: c.kind === "income" ? "Income" : "Expense",
            icon: c.icon as IconName,
          }))}
          onChange={setCategoryId}
        />
      </ScrollView>
      <View className="pt-2">
        <TextField
          label="Search notes"
          value={search}
          onChangeText={setSearch}
          placeholder="e.g. rent, taxi"
          autoCorrect={false}
          returnKeyType="search"
        />
      </View>
      {data ? <MonthTotals rows={data} /> : null}
    </View>
  );

  let empty;
  if (isLoading) empty = <LoadingState label="Loading entries" />;
  else if (error) empty = <ErrorState title="Couldn't load entries" error={error} onRetry={reload} />;
  else if (filtered)
    empty = (
      <EmptyState
        compact
        icon="filter-alt-off"
        title="Nothing matches these filters"
        message="Try another month or clear the filters."
        action={{ label: "Clear filters", onPress: clearAll }}
      />
    );
  else
    empty = (
      <EmptyState
        icon="receipt-long"
        title="No entries this month"
        message="Record what you spend and earn to see where your money goes."
        action={{ label: "Add first entry", onPress: () => router.push("/transaction/new") }}
      />
    );

  return (
    <Screen>
      <TransactionList rows={data ?? []} header={header} empty={empty} withFab />
      <AddFab label="Add entry" onPress={() => router.push("/transaction/new")} />
    </Screen>
  );
}
