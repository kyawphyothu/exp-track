import type { TextInputProps } from "react-native";

import { Input, InputField } from "@/components/ui/input";
import { fonts } from "@/theme/tokens";
import { usePalette } from "@/theme/use-palette";

import { FormField } from "./form-field";

type Props = Omit<TextInputProps, "style"> & {
  label: string;
  error?: string;
  hint?: string;
};

export function TextField({ label, error, hint, ...inputProps }: Props) {
  const palette = usePalette();
  return (
    <FormField label={label} error={error} hint={hint}>
      <Input isInvalid={!!error}>
        <InputField
          accessibilityLabel={label}
          placeholderTextColor={palette.mutedForeground}
          style={{ fontFamily: fonts.regular }}
          {...inputProps}
        />
      </Input>
    </FormField>
  );
}
