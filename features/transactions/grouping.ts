import { dayKey } from "@/lib/dates";

import type { CurrencyInfo } from "../accounts/queries";
import type { TransactionView } from "./queries";

export type CurrencyAmount = { currency: CurrencyInfo; minor: number };

/** Signed effect of an entry: positive for money in, negative for money out. */
export function signedAmount(t: TransactionView, perspectiveAccountId?: number): CurrencyAmount {
  if (t.kind === "income") return { currency: t.currency, minor: t.amountMinor };
  if (t.kind === "expense") return { currency: t.currency, minor: -t.amountMinor };
  if (perspectiveAccountId && t.toAccount?.id === perspectiveAccountId && t.toCurrency) {
    return { currency: t.toCurrency, minor: t.toAmountMinor ?? t.amountMinor };
  }
  return { currency: t.currency, minor: perspectiveAccountId ? -t.amountMinor : 0 };
}

export function sumByCurrency(amounts: CurrencyAmount[]): CurrencyAmount[] {
  const map = new Map<number, CurrencyAmount>();
  for (const a of amounts) {
    const entry = map.get(a.currency.id) ?? { currency: a.currency, minor: 0 };
    entry.minor += a.minor;
    map.set(a.currency.id, entry);
  }
  return [...map.values()];
}

export type DaySection = { key: string; date: Date; net: CurrencyAmount[]; data: TransactionView[] };

/** Groups rows (already newest first) by calendar day; transfers do not change a day's net. */
export function groupByDay(rows: TransactionView[], perspectiveAccountId?: number): DaySection[] {
  const sections: DaySection[] = [];
  for (const row of rows) {
    const key = dayKey(row.occurredAt);
    let section = sections[sections.length - 1];
    if (!section || section.key !== key) {
      section = { key, date: row.occurredAt, net: [], data: [] };
      sections.push(section);
    }
    section.data.push(row);
  }
  for (const section of sections) {
    section.net = sumByCurrency(section.data.map((t) => signedAmount(t, perspectiveAccountId))).filter(
      (a) => a.minor !== 0,
    );
  }
  return sections;
}
