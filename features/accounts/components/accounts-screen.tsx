import { useRouter } from "expo-router";
import { SectionList, View } from "react-native";

import {
  AmountText,
  AppText,
  EmptyState,
  ErrorState,
  ListRow,
  LoadingState,
  Screen,
  TotalRow,
} from "@/components/common";
import { ACCOUNT_TYPES } from "@/db/schema";

import { ACCOUNT_TYPE_META } from "../account-types";
import { totalsByCurrency } from "../queries";
import { useAccounts } from "../use-accounts";

export function AccountsScreen() {
  const router = useRouter();
  const { data, error, isLoading, reload } = useAccounts();

  if (isLoading) return <LoadingState label="Loading accounts" />;
  if (error)
    return (
      <ErrorState
        title="Couldn't load accounts"
        error={error}
        onRetry={reload}
      />
    );

  const accounts = data ?? [];
  const sections = ACCOUNT_TYPES.map((type) => ({
    key: type,
    title: ACCOUNT_TYPE_META[type].plural,
    data: accounts.filter((a) => a.type === type),
  })).filter((s) => s.data.length > 0);
  const totals = totalsByCurrency(accounts);

  return (
    <Screen>
      <SectionList
        sections={sections}
        keyExtractor={(item) => String(item.id)}
        contentContainerClassName="px-4 pb-10"
        stickySectionHeadersEnabled={false}
        ListHeaderComponent={
          totals.length ? (
            <View className="pt-4 pb-2">
              <AppText variant="caption" tone="muted">
                Net worth, kept separate per currency
              </AppText>
              {totals.map((t) => (
                <TotalRow
                  key={t.currency.id}
                  label={t.currency.code}
                  minor={t.totalMinor}
                  currency={t.currency}
                  emphasis
                />
              ))}
            </View>
          ) : undefined
        }
        ListEmptyComponent={
          <EmptyState
            icon="account-balance-wallet"
            title="No accounts yet"
            message="Add where your money lives: cash, a bank account, an e-wallet."
            action={{
              label: "Add account",
              onPress: () => router.push("/account/new"),
            }}
          />
        }
        renderSectionHeader={({ section }) => (
          <AppText
            variant="label"
            tone="muted"
            className="pt-6 pb-1"
            accessibilityRole="header"
          >
            {section.title}
          </AppText>
        )}
        renderItem={({ item }) => (
          <ListRow
            title={item.name}
            subtitle={item.note ?? item.currency.code}
            icon={ACCOUNT_TYPE_META[item.type].icon}
            trailing={
              <AmountText
                minor={item.balanceMinor}
                currency={item.currency}
                signed
                align="right"
              />
            }
            onPress={() =>
              router.push({
                pathname: "/account/[id]",
                params: { id: String(item.id) },
              })
            }
            accessibilityHint="Shows balance history and account options"
          />
        )}
        // ListFooterComponent={
        //   accounts.length ? (
        //     <View className="pt-6">
        //       <ListRow
        //         title="Archived accounts"
        //         icon="inventory-2"
        //         showChevron
        //         ruled={false}
        //         onPress={() => router.push("/archived-accounts")}
        //       />
        //     </View>
        //   ) : undefined
        // }
      />
    </Screen>
  );
}
