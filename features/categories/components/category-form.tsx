import { zodResolver } from "@hookform/resolvers/zod";
import { useState } from "react";
import { Controller, useForm } from "react-hook-form";
import { View } from "react-native";

import { AppButton, AppText, SegmentedControl, TextField } from "@/components/common";
import { errorMessage } from "@/lib/errors";

import { categoryFormSchema, type CategoryFormValues } from "../schema";
import { IconPicker } from "./icon-picker";

type Props = {
  initial: CategoryFormValues;
  /** Kind is fixed once transactions may reference the category. */
  kindLocked?: boolean;
  submitLabel: string;
  onSubmit: (values: CategoryFormValues) => Promise<void>;
};

export function CategoryForm({ initial, kindLocked, submitLabel, onSubmit }: Props) {
  const [formError, setFormError] = useState<string>();
  const {
    control,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<CategoryFormValues>({ resolver: zodResolver(categoryFormSchema), defaultValues: initial });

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
      {kindLocked ? null : (
        <Controller
          control={control}
          name="kind"
          render={({ field }) => (
            <View className="mb-4">
              <SegmentedControl
                accessibilityLabel="Category type"
                segments={[
                  { value: "expense", label: "Expense" },
                  { value: "income", label: "Income" },
                ]}
                value={field.value}
                onChange={field.onChange}
              />
            </View>
          )}
        />
      )}
      <Controller
        control={control}
        name="name"
        render={({ field }) => (
          <TextField
            label="Name"
            value={field.value}
            onChangeText={field.onChange}
            onBlur={field.onBlur}
            placeholder="e.g. Groceries"
            error={errors.name?.message}
            autoCapitalize="sentences"
            returnKeyType="done"
          />
        )}
      />
      <Controller
        control={control}
        name="icon"
        render={({ field }) => <IconPicker value={field.value} onChange={field.onChange} />}
      />
      {formError ? (
        <AppText tone="expense" className="mb-3" accessibilityLiveRegion="polite">
          {formError}
        </AppText>
      ) : null}
      <AppButton label={submitLabel} onPress={submit} loading={isSubmitting} />
    </View>
  );
}
