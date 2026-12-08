import { useState } from "react";
import { Keyboard } from "react-native";

import { Chip } from "./chip";
import { OptionSheet, type SelectOption } from "./option-sheet";

type Props<T extends string | number> = {
  /** Label when nothing is picked, e.g. "Account". */
  label: string;
  value: T | null;
  options: SelectOption<T>[];
  onChange: (value: T | null) => void;
};

/** A chip that opens a sheet; tapping an active chip clears the filter. */
export function FilterChip<T extends string | number>({ label, value, options, onChange }: Props<T>) {
  const [open, setOpen] = useState(false);
  const selected = options.find((o) => o.value === value);
  return (
    <>
      <Chip
        label={selected?.label ?? label}
        selected={!!selected}
        onPress={() => {
          Keyboard.dismiss();
          setOpen(true);
        }}
        onClear={() => onChange(null)}
        accessibilityHint={selected ? undefined : `Filter by ${label.toLowerCase()}`}
      />
      <OptionSheet
        open={open}
        onClose={() => setOpen(false)}
        title={`Filter by ${label.toLowerCase()}`}
        options={options}
        value={value}
        onChange={onChange}
      />
    </>
  );
}
