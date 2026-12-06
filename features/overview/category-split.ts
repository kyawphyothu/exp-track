import type { TransactionView } from "@/features/transactions/queries";

export type CategorySpend = { key: string; name: string; minor: number; other?: boolean };

/** This month's spending in one currency, largest category first, with the tail folded into "Other". */
export function spendingByCategory(rows: TransactionView[], currencyId: number, limit = 5): CategorySpend[] {
  const map = new Map<string, CategorySpend>();
  for (const t of rows) {
    if (t.kind !== "expense" || t.currency.id !== currencyId) continue;
    const key = t.category ? String(t.category.id) : "none";
    const slice = map.get(key) ?? { key, name: t.category?.name ?? "No category", minor: 0 };
    slice.minor += t.amountMinor;
    map.set(key, slice);
  }
  const sorted = [...map.values()]
    .filter((s) => s.minor > 0)
    .sort((a, b) => b.minor - a.minor || a.name.localeCompare(b.name));
  if (sorted.length <= limit) return sorted;
  const rest = sorted.slice(limit).reduce((sum, s) => sum + s.minor, 0);
  return [...sorted.slice(0, limit), { key: "other", name: "Other", minor: rest, other: true }];
}

/** Whole-number percent that never shows a real slice as 0%. */
export function percentLabel(part: number, total: number): string {
  if (total <= 0) return "0%";
  const pct = Math.round((part / total) * 100);
  return pct === 0 && part > 0 ? "<1%" : `${pct}%`;
}
