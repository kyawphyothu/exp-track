import { Stack, useRouter } from "expo-router";
import { useState } from "react";
import { FlatList, View } from "react-native";

import {
  EmptyState,
  ErrorState,
  IconButton,
  LoadingState,
  MonthStepper,
  Screen,
  ScreenIntro,
} from "@/components/common";
import { startOfMonth } from "@/lib/dates";

import { useBudgets } from "../use-budgets";
import { BudgetRow } from "./budget-row";

export function BudgetsScreen() {
  const router = useRouter();
  const [month, setMonth] = useState(() => startOfMonth(new Date()));
  const { data, error, isLoading, reload } = useBudgets(month);

  const add = () => router.push({ pathname: "/budgets/[id]", params: { id: "new" } });

  return (
    <Screen>
      <Stack.Screen options={{ headerRight: () => <IconButton icon="add" label="New budget" onPress={add} /> }} />
      <FlatList
        data={data ?? []}
        keyExtractor={(item) => String(item.id)}
        contentContainerClassName="px-4 pb-10"
        ListHeaderComponent={
          <View className="pt-2">
            <MonthStepper month={month} onChange={setMonth} />
            <ScreenIntro>
              Monthly limits per category. Spending counts expenses in the budget&apos;s currency.
            </ScreenIntro>
          </View>
        }
        ListEmptyComponent={
          isLoading ? (
            <LoadingState label="Loading budgets" />
          ) : error ? (
            <ErrorState title="Couldn't load budgets" error={error} onRetry={reload} />
          ) : (
            <EmptyState
              icon="pie-chart-outline"
              title="No budgets yet"
              message="Set a monthly limit for a category, like Food, and track how much is left."
              action={{ label: "Set a budget", onPress: add }}
            />
          )
        }
        renderItem={({ item }) => <BudgetRow budget={item} />}
      />
    </Screen>
  );
}
