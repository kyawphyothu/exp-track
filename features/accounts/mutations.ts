import { and, eq, ne } from "drizzle-orm";

import { db } from "@/db/client";
import { accounts, currencies } from "@/db/schema";
import { UserError } from "@/lib/errors";
import { parseAmount } from "@/lib/money";

import { accountBalance, accountUsage } from "./queries";
import type { AccountFormValues } from "./schema";

async function toRow(values: AccountFormValues) {
  const [currency] = await db.select().from(currencies).where(eq(currencies.id, values.currencyId));
  if (!currency) throw new UserError("Choose a currency.");
  const parsed = parseAmount(values.openingBalance.trim() || "0", currency.decimals);
  if (!parsed.ok) throw new UserError(`Starting balance: ${parsed.error.toLowerCase()}.`);
  return {
    name: values.name,
    type: values.type,
    currencyId: values.currencyId,
    openingBalanceMinor: values.openingOwed ? -parsed.minor : parsed.minor,
    note: values.note || null,
  };
}

async function assertNameFree(name: string, exceptId?: number) {
  const clash = await db
    .select({ id: accounts.id })
    .from(accounts)
    .where(and(eq(accounts.name, name), exceptId ? ne(accounts.id, exceptId) : undefined));
  if (clash.length) throw new UserError(`You already have an account called “${name}”.`);
}

export async function createAccount(values: AccountFormValues): Promise<number> {
  await assertNameFree(values.name);
  const [row] = await db
    .insert(accounts)
    .values(await toRow(values))
    .returning({ id: accounts.id });
  return row.id;
}

export async function updateAccount(id: number, values: AccountFormValues) {
  await assertNameFree(values.name, id);
  const row = await toRow(values);
  const [current] = await db.select().from(accounts).where(eq(accounts.id, id));
  if (current && current.currencyId !== row.currencyId) {
    const usage = await accountUsage(id);
    if (usage.transactions + usage.recurring > 0) {
      throw new UserError("The currency can't change once the account has entries.");
    }
  }
  await db.update(accounts).set(row).where(eq(accounts.id, id));
}

/** Archiving requires a zero balance so net worth never hides money. */
export async function archiveAccount(id: number) {
  const balance = await accountBalance(id);
  if (balance !== 0) throw new UserError("Transfer the remaining balance out before archiving.");
  await db.update(accounts).set({ archivedAt: new Date() }).where(eq(accounts.id, id));
}

export async function restoreAccount(id: number) {
  await db.update(accounts).set({ archivedAt: null }).where(eq(accounts.id, id));
}

export async function deleteAccount(id: number) {
  const usage = await accountUsage(id);
  if (usage.transactions + usage.recurring > 0) {
    throw new UserError("This account has entries. Archive it instead to keep its history.");
  }
  await db.delete(accounts).where(eq(accounts.id, id));
}
