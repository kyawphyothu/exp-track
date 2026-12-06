import { useLiveData } from "@/db/use-live-data";

import { categoryBreakdown, monthlyFlows, reportCurrencies, type ReportKind } from "./queries";

const TABLES = ["transactions", "accounts", "categories", "currencies"] as const;

export function useReportCurrencies() {
  return useLiveData(reportCurrencies, [...TABLES]);
}

export function useCategoryBreakdown(month: Date, kind: ReportKind, currencyId: number | null) {
  return useLiveData(
    async () => (currencyId ? categoryBreakdown(month, kind, currencyId) : []),
    [...TABLES],
    [month.getTime(), kind, currencyId],
  );
}

export function useMonthlyFlows(month: Date, currencyId: number | null) {
  return useLiveData(
    async () => (currencyId ? monthlyFlows(month, currencyId) : []),
    [...TABLES],
    [month.getTime(), currencyId],
  );
}
