import { SelectField } from "@/components/common";
import { useCurrencies } from "@/features/currencies/use-currencies";
import { errorMessage } from "@/lib/errors";
import { notify } from "@/lib/notify";

import { useDefaultCurrencyCode } from "../use-default-currency";
import { setDefaultCurrencyCode } from "../settings-store";

export function DefaultCurrencyControl() {
  const currencies = useCurrencies();
  const current = useDefaultCurrencyCode();
  const options = (currencies.data ?? []).map((c) => ({ value: c.code, label: `${c.code} · ${c.name}` }));
  const loadError = currencies.error ?? current.error;

  return (
    <SelectField
      label="Default currency"
      value={options.some((o) => o.value === current.data) ? (current.data ?? null) : null}
      options={options}
      onChange={(code) => setDefaultCurrencyCode(code).catch((e) => notify(errorMessage(e)))}
      placeholder={currencies.isLoading || current.isLoading ? "Loading" : "Choose a currency"}
      error={loadError ? "Couldn't load currencies. Close More and open it again." : undefined}
      hint="Shown first in reports and picked for new accounts and entries."
      emptyMessage="Add a currency in More, Currencies."
    />
  );
}
