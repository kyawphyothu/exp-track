import { useRouter } from "expo-router";
import { FlatList } from "react-native";

import { EmptyState, ErrorState, ListRow, LoadingState, Screen } from "@/components/common";
import { formatDate } from "@/lib/dates";

import { ACCOUNT_TYPE_META } from "../account-types";
import { useAccounts } from "../use-accounts";

export function ArchivedAccountsScreen() {
  const router = useRouter();
  const { data, error, isLoading, reload } = useAccounts(true);

  if (isLoading) return <LoadingState label="Loading archived accounts" />;
  if (error) return <ErrorState title="Couldn't load archived accounts" error={error} onRetry={reload} />;

  return (
    <Screen>
      <FlatList
        data={data}
        keyExtractor={(item) => String(item.id)}
        contentContainerClassName="px-4 pb-10"
        ListEmptyComponent={
          <EmptyState
            icon="inventory-2"
            title="Nothing archived"
            message="Accounts you close with a zero balance can be archived from their page."
          />
        }
        renderItem={({ item }) => (
          <ListRow
            title={item.name}
            subtitle={`${item.currency.code} · archived ${item.archivedAt ? formatDate(item.archivedAt) : ""}`}
            icon={ACCOUNT_TYPE_META[item.type].icon}
            showChevron
            onPress={() =>
              router.push({ pathname: "/account/[id]", params: { id: String(item.id), title: item.name } })
            }
            accessibilityHint="Opens the account to see history or restore it"
          />
        )}
      />
    </Screen>
  );
}
