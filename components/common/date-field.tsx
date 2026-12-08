import { DateTimePickerAndroid } from "@react-native-community/datetimepicker";
import { Keyboard, Pressable } from "react-native";

import { formatDate, withTimeOf } from "@/lib/dates";

import { AppText } from "./app-text";
import { FormField } from "./form-field";
import { Icon } from "./icon";

type Props = {
  label: string;
  value: Date | null;
  onChange: (date: Date) => void;
  /** Shown when value is null, e.g. "No end date". */
  emptyLabel?: string;
  onClear?: () => void;
  minimumDate?: Date;
  maximumDate?: Date;
  error?: string;
};

export function DateField({ label, value, onChange, emptyLabel, onClear, minimumDate, maximumDate, error }: Props) {
  const open = () => {
    Keyboard.dismiss();
    const current = value ?? new Date();
    DateTimePickerAndroid.open({
      value: current,
      mode: "date",
      minimumDate,
      maximumDate,
      onChange: (event, picked) => {
        if (event.type === "set" && picked) onChange(withTimeOf(picked, current));
      },
    });
  };

  const text = value ? formatDate(value) : (emptyLabel ?? "Pick a date");

  return (
    <FormField label={label} error={error}>
      <Pressable
        onPress={open}
        accessibilityRole="button"
        accessibilityLabel={`${label}: ${text}`}
        accessibilityHint="Opens a calendar"
        className="min-h-12 flex-row items-center rounded-md border border-input bg-card px-3 active:bg-accent"
      >
        <Icon name="event" size={20} color="mutedForeground" />
        <AppText className="flex-1 ml-2" tone={value ? "default" : "muted"}>
          {text}
        </AppText>
        {value && onClear ? (
          <Pressable
            onPress={onClear}
            accessibilityRole="button"
            accessibilityLabel={`Clear ${label}`}
            hitSlop={8}
            className="w-10 h-10 items-center justify-center rounded-md active:bg-accent"
          >
            <Icon name="close" size={18} color="mutedForeground" />
          </Pressable>
        ) : null}
      </Pressable>
    </FormField>
  );
}
