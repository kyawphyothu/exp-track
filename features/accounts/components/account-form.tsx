import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter } from "expo-router";
import { useState } from "react";
import { Controller, useForm, useWatch } from "react-hook-form";
import { View } from "react-native";

import {
  AppButton,
  AppText,
  MoneyInput,
  SelectField,
  SwitchRow,
  TextField,
} from "@/components/common";
import { ACCOUNT_TYPES } from "@/db/schema";
import { useCurrencies } from "@/features/currencies/use-currencies";
import { errorMessage } from "@/lib/errors";

import { ACCOUNT_TYPE_META } from "../account-types";
import { accountFormSchema, type AccountFormValues } from "../schema";

type Props = {
  initial: AccountFormValues;
  currencyLocked?: boolean;
  submitLabel: string;
  onSubmit: (values: AccountFormValues) => Promise<void>;
};

const typeOptions = ACCOUNT_TYPES.map((t) => ({
  value: t,
  label: ACCOUNT_TYPE_META[t].label,
  icon: ACCOUNT_TYPE_META[t].icon,
}));

export function AccountForm({
  initial,
  currencyLocked,
  submitLabel,
  onSubmit,
}: Props) {
  const router = useRouter();
  const { data: currencies } = useCurrencies();
  const [formError, setFormError] = useState<string>();
  const {
    control,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<AccountFormValues>({
    resolver: zodResolver(accountFormSchema),
    defaultValues: initial,
  });

  const currencyId = useWatch({ control, name: "currencyId" });
  const currency = currencies?.find((c) => c.id === currencyId);

  const submit = handleSubmit(async (values) => {
    setFormError(undefined);
    try {
      await onSubmit(values);
    } catch (e) {
      setFormError(errorMessage(e));
    }
  });

  return (
    <View>
      <Controller
        control={control}
        name="name"
        render={({ field }) => (
          <TextField
            label="Name"
            value={field.value}
            onChangeText={field.onChange}
            onBlur={field.onBlur}
            placeholder="e.g. Wallet, KBZ Bank"
            error={errors.name?.message}
          />
        )}
      />
      <Controller
        control={control}
        name="type"
        render={({ field }) => (
          <SelectField
            label="Type"
            value={field.value}
            options={typeOptions}
            onChange={field.onChange}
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
            options={(currencies ?? []).map((c) => ({
              value: c.id,
              label: `${c.code} · ${c.name}`,
            }))}
            onChange={field.onChange}
            disabled={currencyLocked}
            placeholder="Choose a currency"
            error={errors.currencyId?.message}
            hint={
              currencyLocked
                ? "Locked because this account has entries."
                : undefined
            }
            footerAction={
              currencyLocked
                ? undefined
                : {
                    label: "Add another currency",
                    onPress: () => router.push("/currencies/add"),
                  }
            }
          />
        )}
      />
      <Controller
        control={control}
        name="openingBalance"
        render={({ field }) => (
          <MoneyInput
            label="Starting balance"
            value={field.value}
            onChangeText={field.onChange}
            symbol={currency?.symbol}
          />
        )}
      />
      <Controller
        control={control}
        name="openingOwed"
        render={({ field }) => (
          <SwitchRow
            label="This is money owed"
            description="For credit cards and loans; the balance starts below zero."
            value={field.value}
            onChange={field.onChange}
          />
        )}
      />
      <Controller
        control={control}
        name="note"
        render={({ field }) => (
          <TextField
            label="Note (optional)"
            value={field.value}
            onChangeText={field.onChange}
            placeholder="Account number ending, branch, anything useful"
            error={errors.note?.message}
          />
        )}
      />
      {formError ? (
        <AppText
          tone="expense"
          className="mb-3"
          accessibilityLiveRegion="polite"
        >
          {formError}
        </AppText>
      ) : null}
      <AppButton label={submitLabel} onPress={submit} loading={isSubmitting} />
    </View>
  );
}
