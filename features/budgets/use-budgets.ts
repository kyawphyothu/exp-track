import { useLiveData } from "@/db/use-live-data";

import { getBudget, listBudgets } from "./queries";

export function useBudgets(month: Date) {
  return useLiveData(
    () => listBudgets(month),
    ["budgets", "transactions", "categories", "accounts"],
    [month.getTime()],
  );
}

export function useBudget(id: number) {
  return useLiveData(() => getBudget(id), ["budgets"], [id]);
}
