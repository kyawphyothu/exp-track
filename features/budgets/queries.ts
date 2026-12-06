import { and, asc, eq, gte, lt, sql } from "drizzle-orm";

import { db } from "@/db/client";
import { accounts, budgets, categories, currencies, transactions } from "@/db/schema";
import { monthRange } from "@/lib/dates";

import type { CurrencyInfo } from "../accounts/queries";

export type BudgetView = {
  id: number;
  amountMinor: number;
  spentMinor: number;
  category: { id: number; name: string; icon: string };
  currency: CurrencyInfo;
};

export async function listBudgets(month: Date): Promise<BudgetView[]> {
  const rows = await db
    .select({
      id: budgets.id,
      amountMinor: budgets.amountMinor,
      category: { id: categories.id, name: categories.name, icon: categories.icon },
      currency: { id: currencies.id, code: currencies.code, symbol: currencies.symbol, decimals: currencies.decimals },
    })
    .from(budgets)
    .innerJoin(categories, eq(budgets.categoryId, categories.id))
    .innerJoin(currencies, eq(budgets.currencyId, currencies.id))
    .orderBy(asc(categories.sortOrder), asc(categories.name));

  const { start, end } = monthRange(month);
  const spent = await db
    .select({
      categoryId: transactions.categoryId,
      currencyId: accounts.currencyId,
      total: sql<number>`sum(${transactions.amountMinor})`,
    })
    .from(transactions)
    .innerJoin(accounts, eq(transactions.accountId, accounts.id))
    .where(and(eq(transactions.kind, "expense"), gte(transactions.occurredAt, start), lt(transactions.occurredAt, end)))
    .groupBy(transactions.categoryId, accounts.currencyId);

  const key = (categoryId: number | null, currencyId: number) => `${categoryId}:${currencyId}`;
  const spentMap = new Map(spent.map((s) => [key(s.categoryId, s.currencyId), s.total]));

  return rows.map((r) => ({ ...r, spentMinor: spentMap.get(key(r.category.id, r.currency.id)) ?? 0 }));
}

export async function getBudget(id: number) {
  const [row] = await db.select().from(budgets).where(eq(budgets.id, id));
  return row ?? null;
}
