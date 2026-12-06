import { Stack, useRouter } from "expo-router";
import { useState } from "react";
import { SectionList, View } from "react-native";

import {
  AppText,
  EmptyState,
  ErrorState,
  IconButton,
  ListRow,
  LoadingState,
  Screen,
  SegmentedControl,
  type IconName,
} from "@/components/common";
import type { Category, CategoryKind } from "@/db/schema";

import { useCategories } from "../use-categories";

export function CategoryListScreen() {
  const router = useRouter();
  const [kind, setKind] = useState<CategoryKind>("expense");
  const { data, error, isLoading, reload } = useCategories(kind, true);
  const add = () => router.push({ pathname: "/categories/new", params: { kind } });
  const header = (
    <Stack.Screen
      options={{ headerRight: () => <IconButton icon="add" label={`New ${kind} category`} onPress={add} /> }}
    />
  );

  if (error) {
    return (
      <>
        {header}
        <ErrorState title="Couldn't load categories" error={error} onRetry={reload} />
      </>
    );
  }

  const active = (data ?? []).filter((c) => !c.archivedAt);
  const archived = (data ?? []).filter((c) => c.archivedAt);
  const sections = [
    { key: "active", title: null as string | null, data: active },
    ...(archived.length ? [{ key: "archived", title: "Archived", data: archived }] : []),
  ];

  const open = (c: Category) => router.push({ pathname: "/categories/[id]", params: { id: String(c.id) } });

  return (
    <Screen>
      {header}
      <View className="px-4 pt-3 pb-2">
        <SegmentedControl
          accessibilityLabel="Category type"
          segments={[
            { value: "expense", label: "Expense" },
            { value: "income", label: "Income" },
          ]}
          value={kind}
          onChange={setKind}
        />
      </View>
      {isLoading ? (
        <LoadingState label="Loading categories" />
      ) : (
        <SectionList
          sections={sections}
          keyExtractor={(item) => String(item.id)}
          contentContainerClassName="px-4 pb-10"
          stickySectionHeadersEnabled={false}
          renderSectionHeader={({ section }) =>
            section.title ? (
              <AppText variant="label" tone="muted" className="pt-6 pb-1">
                {section.title}: hidden from pickers, history kept
              </AppText>
            ) : null
          }
          ListEmptyComponent={
            <EmptyState
              icon="label-outline"
              title={`No ${kind} categories`}
              message="Categories group your entries in reports and budgets."
              action={{ label: "New category", onPress: add }}
            />
          }
          renderItem={({ item }) => (
            <ListRow
              title={item.name}
              icon={item.icon as IconName}
              onPress={() => open(item)}
              showChevron
              accessibilityHint="Edit, archive or delete"
            />
          )}
        />
      )}
    </Screen>
  );
}
