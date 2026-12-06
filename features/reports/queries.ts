import { and, asc, desc, eq, gte, inArray, lt, sql } from "drizzle-orm";

import { db } from "@/db/client";
import { accounts, categories, currencies, transactions } from "@/db/schema";
import { addMonths, monthRange, startOfMonth } from "@/lib/dates";

import type { CurrencyInfo } from "../accounts/queries";

export type ReportKind = "expense" | "income";

export type CategorySlice = {
  categoryId: number | null;
  name: string;
  icon: string;
  totalMinor: number;
};

export type MonthFlow = { month: Date; earnedMinor: number; spentMinor: number };

/** Currencies that have at least one income or expense entry; transfers move money, they don't earn or spend it. */
export async function reportCurrencies(): Promise<CurrencyInfo[]> {
  return db
    .selectDistinct({
      id: currencies.id,
      code: currencies.code,
      symbol: currencies.symbol,
      decimals: currencies.decimals,
    })
    .from(transactions)
    .innerJoin(accounts, eq(transactions.accountId, accounts.id))
    .innerJoin(currencies, eq(accounts.currencyId, currencies.id))
    .where(inArray(transactions.kind, ["expense", "income"]))
    .orderBy(asc(currencies.code));
}

export async function categoryBreakdown(month: Date, kind: ReportKind, currencyId: number): Promise<CategorySlice[]> {
  const { start, end } = monthRange(month);
  const total = sql<number>`sum(${transactions.amountMinor})`;
  const rows = await db
    .select({ categoryId: categories.id, name: categories.name, icon: categories.icon, totalMinor: total })
    .from(transactions)
    .innerJoin(accounts, eq(transactions.accountId, accounts.id))
    .leftJoin(categories, eq(transactions.categoryId, categories.id))
    .where(
      and(
        eq(transactions.kind, kind),
        eq(accounts.currencyId, currencyId),
        gte(transactions.occurredAt, start),
        lt(transactions.occurredAt, end),
      ),
    )
    .groupBy(categories.id)
    .orderBy(desc(total));
  return rows.map((r) => ({ ...r, name: r.name ?? "Uncategorized", icon: r.icon ?? "label" }));
}

/** Earned and spent for the `count` months ending with `month`, oldest first. */
export async function monthlyFlows(month: Date, currencyId: number, count = 6): Promise<MonthFlow[]> {
  const last = startOfMonth(month);
  const first = addMonths(last, -(count - 1));
  const rows = await db
    .select({ kind: transactions.kind, occurredAt: transactions.occurredAt, amountMinor: transactions.amountMinor })
    .from(transactions)
    .innerJoin(accounts, eq(transactions.accountId, accounts.id))
    .where(
      and(
        inArray(transactions.kind, ["expense", "income"]),
        eq(accounts.currencyId, currencyId),
        gte(transactions.occurredAt, first),
        lt(transactions.occurredAt, monthRange(last).end),
      ),
    );

  const flows: MonthFlow[] = Array.from({ length: count }, (_, i) => ({
    month: addMonths(first, i),
    earnedMinor: 0,
    spentMinor: 0,
  }));
  for (const r of rows) {
    const index = (r.occurredAt.getFullYear() - first.getFullYear()) * 12 + r.occurredAt.getMonth() - first.getMonth();
    const flow = flows[index];
    if (!flow) continue;
    if (r.kind === "income") flow.earnedMinor += r.amountMinor;
    else flow.spentMinor += r.amountMinor;
  }
  return flows;
}
