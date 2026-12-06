import { asc, count, eq } from "drizzle-orm";

import { db } from "@/db/client";
import { accounts, budgets, currencies } from "@/db/schema";

export function listCurrencies() {
  return db.select().from(currencies).orderBy(asc(currencies.code));
}

export async function currencyUsage(id: number): Promise<number> {
  const [a] = await db.select({ n: count() }).from(accounts).where(eq(accounts.currencyId, id));
  const [b] = await db.select({ n: count() }).from(budgets).where(eq(budgets.currencyId, id));
  return (a?.n ?? 0) + (b?.n ?? 0);
}
