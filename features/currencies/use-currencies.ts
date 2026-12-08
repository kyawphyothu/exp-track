import { useLiveData } from "@/db/use-live-data";

import { listCurrencies } from "./queries";

export function useCurrencies() {
  return useLiveData(() => listCurrencies(), ["currencies"]);
}
