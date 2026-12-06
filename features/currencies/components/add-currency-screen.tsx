import { useRouter } from "expo-router";
import { useMemo, useState } from "react";
import { FlatList, View } from "react-native";

import { AppText, ErrorState, Icon, ListRow, LoadingState, Screen, TextField } from "@/components/common";
import { currencyCatalog, type CatalogCurrency } from "@/constants/currency-catalog";
import { errorMessage } from "@/lib/errors";
import { notify } from "@/lib/notify";

import { addCurrency } from "../mutations";
import { useCurrencies } from "../use-currencies";

export function AddCurrencyScreen() {
  const router = useRouter();
  const [search, setSearch] = useState("");
  const { data, error, isLoading, reload } = useCurrencies();

  const added = useMemo(() => new Set((data ?? []).map((c) => c.code)), [data]);
  const results = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return currencyCatalog;
    return currencyCatalog.filter(
      (c) => c.code.toLowerCase().includes(q) || c.name.toLowerCase().includes(q) || c.symbol.toLowerCase() === q,
    );
  }, [search]);

  if (isLoading) return <LoadingState label="Loading currencies" />;
  if (error) return <ErrorState title="Couldn't load currencies" error={error} onRetry={reload} />;

  const onPick = async (item: CatalogCurrency) => {
    try {
      await addCurrency(item);
      notify(`${item.code} added`);
      router.back();
    } catch (e) {
      notify(errorMessage(e));
    }
  };

  return (
    <Screen>
      <View className="px-4 pt-3">
        <TextField
          label="Search"
          value={search}
          onChangeText={setSearch}
          placeholder="Name or code, e.g. THB"
          autoCapitalize="none"
          autoCorrect={false}
        />
      </View>
      <FlatList
        data={results}
        keyExtractor={(item) => item.code}
        keyboardShouldPersistTaps="handled"
        contentContainerClassName="px-4 pb-10"
        ListEmptyComponent={
          <AppText tone="muted" className="py-6">
            No currency matches “{search}”.
          </AppText>
        }
        renderItem={({ item }) => {
          const isAdded = added.has(item.code);
          return (
            <ListRow
              title={item.name}
              subtitle={`${item.code} · ${item.symbol}`}
              onPress={isAdded ? undefined : () => onPick(item)}
              accessibilityLabel={isAdded ? `${item.name}, already added` : `Add ${item.name}`}
              trailing={
                isAdded ? (
                  <View className="flex-row items-center gap-1">
                    <Icon name="check" size={18} color="primary" />
                    <AppText variant="caption" tone="primary">
                      Added
                    </AppText>
                  </View>
                ) : null
              }
            />
          );
        }}
      />
    </Screen>
  );
}
