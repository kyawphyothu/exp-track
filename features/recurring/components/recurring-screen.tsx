import { Stack, useRouter } from "expo-router";
import { FlatList, View } from "react-native";

import { AppText, EmptyState, ErrorState, IconButton, LoadingState, Screen } from "@/components/common";

import { useRules } from "../use-recurring";
import { RuleRow } from "./rule-row";

export function RecurringScreen() {
  const router = useRouter();
  const { data, error, isLoading, reload } = useRules();
  const add = () => router.push("/recurring/new");

  return (
    <Screen>
      <Stack.Screen
        options={{ headerRight: () => <IconButton icon="add" label="New recurring entry" onPress={add} /> }}
      />
      <FlatList
        data={data ?? []}
        keyExtractor={(item) => String(item.id)}
        contentContainerClassName="px-4 pb-10"
        ListHeaderComponent={
          data?.length ? (
            <View className="pt-2 pb-1">
              <AppText tone="muted">Due entries are added when you open the app.</AppText>
            </View>
          ) : undefined
        }
        ListEmptyComponent={
          isLoading ? (
            <LoadingState label="Loading recurring entries" />
          ) : error ? (
            <ErrorState title="Couldn't load recurring entries" error={error} onRetry={reload} />
          ) : (
            <EmptyState
              icon="event-repeat"
              title="Nothing repeats yet"
              message="Rent, salary or a phone plan can be added for you on schedule."
              action={{ label: "Add recurring entry", onPress: add }}
            />
          )
        }
        renderItem={({ item }) => <RuleRow rule={item} />}
      />
    </Screen>
  );
}
