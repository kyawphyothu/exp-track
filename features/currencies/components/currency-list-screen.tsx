import { useRouter } from "expo-router";
import { useState } from "react";
import { FlatList } from "react-native";

import {
  ConfirmDialog,
  EmptyState,
  ErrorState,
  IconButton,
  IconTile,
  ListRow,
  LoadingState,
  Screen,
  ScreenIntro,
} from "@/components/common";
import type { Currency } from "@/db/schema";
import { errorMessage } from "@/lib/errors";
import { notify } from "@/lib/notify";

import { removeCurrency } from "../mutations";
import { useCurrencies } from "../use-currencies";

export function CurrencyListScreen() {
  const router = useRouter();
  const { data, error, isLoading, reload } = useCurrencies();
  const [pending, setPending] = useState<Currency | null>(null);
  const [busy, setBusy] = useState(false);

  if (isLoading) return <LoadingState label="Loading currencies" />;
  if (error) return <ErrorState title="Couldn't load currencies" error={error} onRetry={reload} />;

  const confirmRemove = async () => {
    if (!pending) return;
    setBusy(true);
    try {
      await removeCurrency(pending.id);
      notify(`${pending.code} removed`);
    } catch (e) {
      notify(errorMessage(e));
    } finally {
      setBusy(false);
      setPending(null);
    }
  };

  return (
    <Screen>
      <FlatList
        data={data}
        keyExtractor={(item) => String(item.id)}
        contentContainerClassName="px-4 pb-10"
        ListHeaderComponent={
          <ScreenIntro>
            Accounts and budgets can use these currencies. Totals are kept separate for each one.
          </ScreenIntro>
        }
        ListEmptyComponent={
          <EmptyState
            icon="payments"
            title="No currencies"
            message="Add the currency your money is kept in."
            action={{ label: "Add currency", onPress: () => router.push("/currencies/add") }}
          />
        }
        renderItem={({ item }) => (
          <ListRow
            title={item.name}
            subtitle={`${item.code} · ${item.symbol} · ${item.decimals} decimals`}
            leading={<IconTile label={item.symbol} />}
            trailing={
              <IconButton
                icon="delete-outline"
                label={`Remove ${item.code}`}
                onPress={() => setPending(item)}
                color="mutedForeground"
              />
            }
          />
        )}
      />
      <ConfirmDialog
        open={pending !== null}
        title={`Remove ${pending?.code ?? ""}?`}
        message="You can add it again later from the currency list."
        confirmLabel="Remove"
        destructive
        busy={busy}
        onConfirm={confirmRemove}
        onCancel={() => setPending(null)}
      />
    </Screen>
  );
}
