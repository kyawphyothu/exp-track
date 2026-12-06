import { zodResolver } from "@hookform/resolvers/zod";
import { Stack, useRouter } from "expo-router";
import { useState } from "react";
import { Controller, useForm, useWatch } from "react-hook-form";
import { View } from "react-native";

import {
  AppButton,
  AppText,
  ConfirmDialog,
  ErrorState,
  LoadingState,
  MoneyInput,
  Screen,
  SelectField,
  type IconName,
} from "@/components/common";
import type { Budget } from "@/db/schema";
import { useCategories } from "@/features/categories/use-categories";
import { useCurrencies } from "@/features/currencies/use-currencies";
import { errorMessage } from "@/lib/errors";
import { minorToInput } from "@/lib/money";
import { notify } from "@/lib/notify";

import { deleteBudget, saveBudget } from "../mutations";
import { budgetFormSchema, type BudgetFormValues } from "../schema";
import { useBudget } from "../use-budgets";

export function BudgetEditorScreen({ id }: { id: number | null }) {
  const router = useRouter();
  const existing = useBudget(id ?? -1);
  const { data: currencies, isLoading } = useCurrencies();

  if (isLoading || (id !== null && existing.isLoading)) return <LoadingState label="Loading budget" />;
  if (id !== null && !existing.data) {
    return (
      <ErrorState
        title="Budget not found"
        error="It may have been removed."
        onRetry={() => router.back()}
        retryLabel="Go back"
      />
    );
  }
  const budget = id !== null ? existing.data : null;
  const currency = currencies?.find((c) => c.id === budget?.currencyId);

  return (
    <BudgetForm
      budget={budget ?? null}
      initial={{
        categoryId: budget?.categoryId ?? 0,
        currencyId: budget?.currencyId ?? currencies?.[0]?.id ?? 0,
        amount: budget && currency ? minorToInput(budget.amountMinor, currency.decimals) : "",
      }}
    />
  );
}

function BudgetForm({ budget, initial }: { budget: Budget | null; initial: BudgetFormValues }) {
  const router = useRouter();
  const { data: categories } = useCategories("expense");
  const { data: currencies } = useCurrencies();
  const [formError, setFormError] = useState<string>();
  const [confirmDelete, setConfirmDelete] = useState(false);
  const {
    control,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<BudgetFormValues>({ resolver: zodResolver(budgetFormSchema), defaultValues: initial });
  const currencyId = useWatch({ control, name: "currencyId" });
  const symbol = currencies?.find((c) => c.id === currencyId)?.symbol;

  const submit = handleSubmit(async (values) => {
    setFormError(undefined);
    try {
      await saveBudget(values, budget?.id);
      notify(budget ? "Budget saved" : "Budget created");
      router.back();
    } catch (e) {
      setFormError(errorMessage(e));
    }
  });

  return (
    <Screen scroll>
      <Stack.Screen options={{ title: budget ? "Edit budget" : "New budget" }} />
      <Controller
        control={control}
        name="categoryId"
        render={({ field }) => (
          <SelectField
            label="Category"
            value={field.value > 0 ? field.value : null}
            options={(categories ?? []).map((c) => ({ value: c.id, label: c.name, icon: c.icon as IconName }))}
            onChange={field.onChange}
            placeholder="Choose an expense category"
            error={errors.categoryId?.message}
          />
        )}
      />
      <Controller
        control={control}
        name="currencyId"
        render={({ field }) => (
          <SelectField
            label="Currency"
            value={field.value > 0 ? field.value : null}
            options={(currencies ?? []).map((c) => ({ value: c.id, label: `${c.code} · ${c.name}` }))}
            onChange={field.onChange}
            error={errors.currencyId?.message}
          />
        )}
      />
      <Controller
        control={control}
        name="amount"
        render={({ field }) => (
          <MoneyInput
            label="Monthly limit"
            value={field.value}
            onChangeText={field.onChange}
            symbol={symbol}
            error={errors.amount?.message}
            hint="Resets on the first of every month."
          />
        )}
      />
      {formError ? (
        <AppText tone="expense" className="mb-3" accessibilityLiveRegion="polite">
          {formError}
        </AppText>
      ) : null}
      <AppButton label={budget ? "Save changes" : "Create budget"} onPress={submit} loading={isSubmitting} />
      {budget ? (
        <View className="mt-3">
          <AppButton
            label="Remove budget"
            variant="ghost"
            icon="delete-outline"
            onPress={() => setConfirmDelete(true)}
          />
        </View>
      ) : null}
      <ConfirmDialog
        open={confirmDelete}
        title="Remove this budget?"
        message="Your entries stay as they are; only the limit goes away."
        confirmLabel="Remove"
        destructive
        onConfirm={async () => {
          if (!budget) return;
          await deleteBudget(budget.id);
          notify("Budget removed");
          setConfirmDelete(false);
          router.back();
        }}
        onCancel={() => setConfirmDelete(false)}
      />
    </Screen>
  );
}
