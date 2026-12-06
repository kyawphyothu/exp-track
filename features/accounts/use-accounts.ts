import { useLiveData } from "@/db/use-live-data";

import { getAccount, listAccounts } from "./queries";

const TABLES = ["accounts", "transactions", "currencies"] as const;

export function useAccounts(archived = false) {
  return useLiveData(() => listAccounts({ archived }), [...TABLES], [archived]);
}

export function useAccount(id: number) {
  return useLiveData(() => getAccount(id), [...TABLES], [id]);
}
