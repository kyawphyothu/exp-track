import { useLiveData } from "@/db/use-live-data";

import { getTransaction, listTransactions, type TransactionFilter } from "./queries";

const TABLES = ["transactions", "accounts", "categories", "currencies"] as const;

export function useTransactions(filter: TransactionFilter) {
  return useLiveData(
    () => listTransactions(filter),
    [...TABLES],
    [
      filter.range?.start.getTime(),
      filter.range?.end.getTime(),
      filter.kind,
      filter.accountId,
      filter.categoryId,
      filter.search,
      filter.limit,
    ],
  );
}

export function useTransaction(id: number) {
  return useLiveData(() => getTransaction(id), [...TABLES], [id]);
}
