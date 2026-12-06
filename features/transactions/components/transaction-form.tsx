import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter } from "expo-router";
import { useMemo, useState } from "react";
import { Controller, useForm, useWatch } from "react-hook-form";
import { View } from "react-native";

import {
  AppButton,
  AppText,
  DateField,
  MoneyInput,
  SegmentedControl,
  SelectField,
  TextField,
  type IconName,
  type SelectOption,
} from "@/components/common";
import type { CategoryKind } from "@/db/schema";
import { useAccounts } from "@/features/accounts/use-accounts";
import { useCategories } from "@/features/categories/use-categories";
import { errorMessage } from "@/lib/errors";
import { formatMoney } from "@/lib/money";

import { transactionFormSchema, type TransactionFormValues } from "../schema";

type Props = {
  initial: TransactionFormValues;
  submitLabel: string;
  onSubmit: (values: TransactionFormValues) => Promise<void>;
  /** Extra controls under the save button, e.g. delete on the edit screen. */
  footer?: React.ReactNode;
  dateLabel?: string;
  /** Rendered under the date; recurring rules put their repeat settings here. */
  scheduleSlot?: React.ReactNode;
};

const KIND_SEGMENTS = [
  { value: "expense" as const, label: "Expense" },
  { value: "income" as const, label: "Income" },
  { value: "transfer" as const, label: "Transfer" },
];

export function TransactionForm({ initial, submitLabel, onSubmit, footer, dateLabel = "Date", scheduleSlot }: Props) {
  const router = useRouter();
  const [formError, setFormError] = useState<string>();
  const {
    control,
    handleSubmit,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm<TransactionFormValues>({ resolver: zodResolver(transactionFormSchema), defaultValues: initial });

  const [kind, accountId, toAccountId, categoryId] = useWatch({
    control,
    name: ["kind", "accountId", "toAccountId", "categoryId"],
  });

  const { data: active } = useAccounts(false);
  const { data: archived } = useAccounts(true);
  const categoryKind: CategoryKind = kind === "income" ? "income" : "expense";
  const { data: categories } = useCategories(categoryKind, true);

  const allAccounts = useMemo(() => [...(active ?? []), ...(archived ?? [])], [active, archived]);
  const accountOptions: SelectOption<number>[] = useMemo(
    () =>
      allAccounts
        .filter((a) => !a.archivedAt || a.id === accountId || a.id === toAccountId)
        .map((a) => ({
          value: a.id,
          label: a.name,
          description: `${formatMoney(a.balanceMinor, a.currency)}${a.archivedAt ? " · archived" : ""}`,
        })),
    [allAccounts, accountId, toAccountId],
  );
  const categoryOptions: SelectOption<number>[] = (categories ?? [])
    .filter((c) => !c.archivedAt || c.id === categoryId)
    .map((c) => ({ value: c.id, label: c.name, icon: c.icon as IconName }));

  const from = allAccounts.find((a) => a.id === accountId);
  const to = allAccounts.find((a) => a.id === toAccountId);
  const crossCurrency = kind === "transfer" && from && to && from.currency.id !== to.currency.id;

  const submit = handleSubmit(async (values) => {
    setFormError(undefined);
    try {
      await onSubmit(values);
    } catch (e) {
      setFormError(errorMessage(e));
    }
  });

  if (active && active.length === 0 && !accountId) {
    return (
      <View className="py-10 items-center">
        <AppText variant="heading" align="center">
          Add an account first
        </AppText>
        <AppText tone="muted" align="center" className="mt-1 mb-4">
          Every entry belongs to an account, like your wallet or bank.
        </AppText>
        <AppButton label="Add account" icon="add" onPress={() => router.replace("/account/new")} />
      </View>
    );
  }

  return (
    <View>
      <View className="mb-5">
        <Controller
          control={control}
          name="kind"
          render={({ field }) => (
            <SegmentedControl
              accessibilityLabel="Entry type"
              segments={KIND_SEGMENTS}
              value={field.value}
              onChange={(next) => {
                if (next !== field.value) setValue("categoryId", null);
                field.onChange(next);
              }}
            />
          )}
        />
      </View>

      <Controller
        control={control}
        name="amount"
        render={({ field }) => (
          <MoneyInput
            label={kind === "transfer" ? "Amount sent" : "Amount"}
            value={field.value}
            onChangeText={field.onChange}
            symbol={from?.currency.symbol}
            error={errors.amount?.message}
            autoFocus={!initial.amount}
          />
        )}
      />

      <Controller
        control={control}
        name="accountId"
        render={({ field }) => (
          <SelectField
            label={kind === "transfer" ? "From account" : "Account"}
            value={field.value}
            options={accountOptions}
            onChange={field.onChange}
            placeholder="Choose an account"
            error={errors.accountId?.message}
          />
        )}
      />

      {kind === "transfer" ? (
        <>
          <Controller
            control={control}
            name="toAccountId"
            render={({ field }) => (
              <SelectField
                label="To account"
                value={field.value}
                options={accountOptions.filter((o) => o.value !== accountId)}
                onChange={field.onChange}
                placeholder="Choose an account"
                error={errors.toAccountId?.message}
              />
            )}
          />
          {crossCurrency ? (
            <Controller
              control={control}
              name="toAmount"
              render={({ field }) => (
                <MoneyInput
                  label="Amount received"
                  value={field.value}
                  onChangeText={field.onChange}
                  symbol={to?.currency.symbol}
                  hint={`What arrived in ${to?.name} after conversion.`}
                />
              )}
            />
          ) : null}
        </>
      ) : (
        <Controller
          control={control}
          name="categoryId"
          render={({ field }) => (
            <SelectField
              label="Category"
              value={field.value}
              options={categoryOptions}
              onChange={field.onChange}
              placeholder="Choose a category"
              error={errors.categoryId?.message}
              emptyMessage={`No ${categoryKind} categories yet.`}
              footerAction={{
                label: "New category",
                onPress: () => router.push({ pathname: "/categories/new", params: { kind: categoryKind } }),
              }}
            />
          )}
        />
      )}

      <Controller
        control={control}
        name="occurredAt"
        render={({ field }) => <DateField label={dateLabel} value={field.value} onChange={field.onChange} />}
      />
      {scheduleSlot}

      <Controller
        control={control}
        name="note"
        render={({ field }) => (
          <TextField
            label="Note (optional)"
            value={field.value}
            onChangeText={field.onChange}
            placeholder={kind === "transfer" ? "e.g. ATM withdrawal" : "e.g. Lunch with Aye"}
            error={errors.note?.message}
            returnKeyType="done"
            onSubmitEditing={() => submit()}
          />
        )}
      />

      {formError ? (
        <AppText tone="expense" className="mb-3" accessibilityLiveRegion="polite">
          {formError}
        </AppText>
      ) : null}
      <AppButton label={submitLabel} onPress={submit} loading={isSubmitting} />
      {footer}
    </View>
  );
}
