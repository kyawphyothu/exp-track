import { useRouter } from "expo-router";

import { ErrorState, LoadingState, Screen } from "@/components/common";
import { useCurrencies } from "@/features/currencies/use-currencies";
import { pickDefault } from "@/features/settings/default-currency";
import { useDefaultCurrencyCode } from "@/features/settings/use-default-currency";
import { useLiveData } from "@/db/use-live-data";
import { minorToInput } from "@/lib/money";
import { notify } from "@/lib/notify";

import { createAccount, updateAccount } from "../mutations";
import { accountUsage } from "../queries";
import { useAccount } from "../use-accounts";
import { AccountForm } from "./account-form";

export function NewAccountScreen() {
  const router = useRouter();
  const { data: currencies, isLoading } = useCurrencies();
  const defaultCode = useDefaultCurrencyCode();
  if (isLoading || defaultCode.isLoading) return <LoadingState label="Loading currencies" />;
  return (
    <Screen scroll>
      <AccountForm
        initial={{
          name: "",
          type: "cash",
          currencyId: pickDefault(currencies ?? [], defaultCode.data, (c) => c.code)?.id ?? 0,
          openingBalance: "",
          openingOwed: false,
          note: "",
        }}
        submitLabel="Create account"
        onSubmit={async (values) => {
          const id = await createAccount(values);
          notify("Account created");
          router.replace({ pathname: "/account/[id]", params: { id: String(id), title: values.name } });
        }}
      />
    </Screen>
  );
}

export function EditAccountScreen({ id }: { id: number }) {
  const router = useRouter();
  const { data: account, error, isLoading, reload } = useAccount(id);
  const usage = useLiveData(() => accountUsage(id), ["transactions", "recurring_rules"], [id]);

  if (isLoading || usage.isLoading) return <LoadingState label="Loading account" />;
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

  const used = (usage.data?.transactions ?? 0) + (usage.data?.recurring ?? 0) > 0;

  return (
    <Screen scroll>
      <AccountForm
        initial={{
          name: account.name,
          type: account.type,
          currencyId: account.currency.id,
          openingBalance: minorToInput(Math.abs(account.openingBalanceMinor), account.currency.decimals),
          openingOwed: account.openingBalanceMinor < 0,
          note: account.note ?? "",
        }}
        currencyLocked={used}
        submitLabel="Save changes"
        onSubmit={async (values) => {
          await updateAccount(id, values);
          notify("Account saved");
          router.back();
        }}
      />
    </Screen>
  );
}
