import { eq } from "drizzle-orm";

import { db } from "@/db/client";
import { accounts, categories, currencies, transactions, type NewTransaction } from "@/db/schema";
import { UserError } from "@/lib/errors";
import { parseAmount } from "@/lib/money";

import type { TransactionFormValues } from "./schema";

async function currencyOf(accountId: number) {
  const [row] = await db
    .select({ decimals: currencies.decimals, currencyId: accounts.currencyId, archivedAt: accounts.archivedAt })
    .from(accounts)
    .innerJoin(currencies, eq(accounts.currencyId, currencies.id))
    .where(eq(accounts.id, accountId));
  if (!row) throw new UserError("That account no longer exists.");
  return row;
}

function parseOrThrow(text: string, decimals: number, label: string): number {
  const parsed = parseAmount(text, decimals);
  if (!parsed.ok) throw new UserError(`${label}: ${parsed.error.toLowerCase()}.`);
  if (parsed.minor === 0) throw new UserError(`${label} must be more than zero.`);
  return parsed.minor;
}

/** Turns form text into a ledger row, checking amounts against each account's currency. */
export async function buildTransactionRow(values: TransactionFormValues): Promise<NewTransaction> {
  if (!values.accountId) throw new UserError("Choose an account.");
  const from = await currencyOf(values.accountId);
  const amountMinor = parseOrThrow(values.amount, from.decimals, "Amount");

  if (values.kind === "transfer") {
    if (!values.toAccountId) throw new UserError("Choose where the money goes.");
    const to = await currencyOf(values.toAccountId);
    const toAmountMinor =
      to.currencyId === from.currencyId ? amountMinor : parseOrThrow(values.toAmount, to.decimals, "Amount received");
    return {
      kind: "transfer",
      amountMinor,
      toAmountMinor,
      accountId: values.accountId,
      toAccountId: values.toAccountId,
      categoryId: null,
      occurredAt: values.occurredAt,
      note: values.note || null,
    };
  }

  if (!values.categoryId) throw new UserError("Choose a category.");
  const [category] = await db
    .select({ kind: categories.kind })
    .from(categories)
    .where(eq(categories.id, values.categoryId));
  if (!category || category.kind !== values.kind) throw new UserError("Choose a category that matches the entry type.");

  return {
    kind: values.kind,
    amountMinor,
    toAmountMinor: null,
    accountId: values.accountId,
    toAccountId: null,
    categoryId: values.categoryId,
    occurredAt: values.occurredAt,
    note: values.note || null,
  };
}

export async function saveTransaction(values: TransactionFormValues, id?: number) {
  const row = await buildTransactionRow(values);
  if (id) await db.update(transactions).set(row).where(eq(transactions.id, id));
  else await db.insert(transactions).values(row);
}

export async function deleteTransaction(id: number) {
  await db.delete(transactions).where(eq(transactions.id, id));
}
