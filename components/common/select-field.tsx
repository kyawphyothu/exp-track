import { useState } from "react";
import { Keyboard, Pressable } from "react-native";

import { AppText } from "./app-text";
import { FormField } from "./form-field";
import { Icon } from "./icon";
import { OptionSheet, type SelectOption } from "./option-sheet";

export type { SelectOption };

type Props<T extends string | number> = {
  label: string;
  value: T | null;
  options: SelectOption<T>[];
  onChange: (value: T) => void;
  placeholder?: string;
  error?: string;
  hint?: string;
  /** Shown inside the sheet when there is nothing to pick. */
  emptyMessage?: string;
  footerAction?: { label: string; onPress: () => void };
  disabled?: boolean;
};

/** A field that opens a bottom sheet of options; the platform-native pattern for pickers. */
export function SelectField<T extends string | number>({
  label,
  value,
  options,
  onChange,
  placeholder = "Choose",
  error,
  hint,
  emptyMessage = "Nothing to choose yet.",
  footerAction,
  disabled,
}: Props<T>) {
  const [open, setOpen] = useState(false);
  const selected = options.find((o) => o.value === value) ?? null;

  return (
    <FormField label={label} error={error} hint={hint}>
      <Pressable
        onPress={() => {
          Keyboard.dismiss();
          setOpen(true);
        }}
        disabled={disabled}
        accessibilityRole="button"
        accessibilityLabel={`${label}: ${selected?.label ?? placeholder}`}
        accessibilityHint={disabled ? undefined : "Opens a list to choose from"}
        accessibilityState={{ disabled: !!disabled }}
        className={`min-h-12 flex-row items-center rounded-md bg-card px-3 active:bg-accent ${disabled ? "opacity-50" : ""} ${
          error ? "border-2 border-destructive" : "border border-input"
        }`}
      >
        {selected?.icon ? <Icon name={selected.icon} size={20} color="mutedForeground" /> : null}
        <AppText
          className={`flex-1 ${selected?.icon ? "ml-2" : ""}`}
          tone={selected ? "default" : "muted"}
          numberOfLines={1}
        >
          {selected?.label ?? placeholder}
        </AppText>
        {disabled ? (
          <Icon name="lock-outline" size={18} color="mutedForeground" />
        ) : (
          <Icon name="expand-more" color="mutedForeground" />
        )}
      </Pressable>

      <OptionSheet
        open={open}
        onClose={() => setOpen(false)}
        title={label}
        options={options}
        value={value}
        onChange={onChange}
        emptyMessage={emptyMessage}
        footerAction={footerAction}
      />
    </FormField>
  );
}
