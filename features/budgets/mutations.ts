import { and, eq, ne } from "drizzle-orm";

import { db } from "@/db/client";
import { budgets, currencies } from "@/db/schema";
import { UserError } from "@/lib/errors";
import { parseAmount } from "@/lib/money";

import type { BudgetFormValues } from "./schema";

export async function saveBudget(values: BudgetFormValues, id?: number) {
  const [currency] = await db.select().from(currencies).where(eq(currencies.id, values.currencyId));
  if (!currency) throw new UserError("Choose a currency.");
  const parsed = parseAmount(values.amount, currency.decimals);
  if (!parsed.ok) throw new UserError(`Limit: ${parsed.error.toLowerCase()}.`);
  if (parsed.minor === 0) throw new UserError("The limit must be more than zero.");

  const clash = await db
    .select({ id: budgets.id })
    .from(budgets)
    .where(
      and(
        eq(budgets.categoryId, values.categoryId),
        eq(budgets.currencyId, values.currencyId),
        id ? ne(budgets.id, id) : undefined,
      ),
    );
  if (clash.length) throw new UserError("This category already has a budget in that currency.");

  const row = { categoryId: values.categoryId, currencyId: values.currencyId, amountMinor: parsed.minor };
  if (id) await db.update(budgets).set(row).where(eq(budgets.id, id));
  else await db.insert(budgets).values(row);
}

export async function deleteBudget(id: number) {
  await db.delete(budgets).where(eq(budgets.id, id));
}
