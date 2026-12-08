import { useRef, type ComponentRef } from "react";
import { View } from "react-native";

import { Input, InputField } from "@/components/ui/input";
import { fonts } from "@/theme/tokens";
import { usePalette } from "@/theme/use-palette";

import { AppText } from "./app-text";
import { FormField } from "./form-field";
import { useFocusAfterTransition } from "./use-focus-after-transition";

type Props = {
  label: string;
  value: string;
  onChangeText: (text: string) => void;
  symbol?: string;
  error?: string;
  hint?: string;
  /** Focuses once the screen has finished sliding in. */
  autoFocus?: boolean;
  onSubmitEditing?: () => void;
};

/** Raw text stays in the form; parseAmount converts it to minor units on submit. */
export function MoneyInput({ label, value, onChangeText, symbol, error, hint, autoFocus, onSubmitEditing }: Props) {
  const palette = usePalette();
  const input = useRef<ComponentRef<typeof InputField>>(null);
  useFocusAfterTransition(input, !!autoFocus);
  return (
    <FormField label={label} error={error} hint={hint}>
      <Input isInvalid={!!error} className="min-h-14">
        {symbol ? (
          <View accessibilityElementsHidden importantForAccessibility="no">
            <AppText variant="heading" tone="muted">
              {symbol}
            </AppText>
          </View>
        ) : null}
        <InputField
          accessibilityLabel={symbol ? `${label} in ${symbol}` : label}
          value={value}
          onChangeText={onChangeText}
          keyboardType="decimal-pad"
          inputMode="decimal"
          placeholder="0"
          placeholderTextColor={palette.mutedForeground}
          ref={input}
          onSubmitEditing={onSubmitEditing}
          returnKeyType="done"
          style={{ fontFamily: fonts.semibold, fontSize: 22, fontVariant: ["tabular-nums"] }}
        />
      </Input>
    </FormField>
  );
}
