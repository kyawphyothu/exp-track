import { useLiveData } from "@/db/use-live-data";

import { getRule, listRules, upcomingRules } from "./queries";

const TABLES = ["recurring_rules", "accounts", "categories"] as const;

export function useRules() {
  return useLiveData(listRules, [...TABLES]);
}

export function useRule(id: number) {
  return useLiveData(() => getRule(id), [...TABLES], [id]);
}

export function useUpcomingRules(limit: number) {
  return useLiveData(() => upcomingRules(limit), [...TABLES], [limit]);
}
