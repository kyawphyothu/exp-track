import { eq } from "drizzle-orm";

import type { CatalogCurrency } from "@/constants/currency-catalog";
import { db } from "@/db/client";
import { currencies } from "@/db/schema";
import { UserError } from "@/lib/errors";

import { currencyUsage } from "./queries";

export async function addCurrency(item: CatalogCurrency) {
  await db.insert(currencies).values(item).onConflictDoNothing();
}

export async function removeCurrency(id: number) {
  if ((await currencyUsage(id)) > 0) {
    throw new UserError("Accounts or budgets use this currency. Remove them first.");
  }
  await db.delete(currencies).where(eq(currencies.id, id));
}
