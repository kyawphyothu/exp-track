import { useLiveData } from "@/db/use-live-data";

import { getDefaultCurrencyCode } from "./settings-store";

export function useDefaultCurrencyCode() {
  return useLiveData(getDefaultCurrencyCode, ["settings"]);
}
