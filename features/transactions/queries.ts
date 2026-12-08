import { and, desc, eq, gte, like, lt, or, type SQL } from "drizzle-orm";
import { alias } from "drizzle-orm/sqlite-core";

import { db } from "@/db/client";
import { accounts, categories, currencies, transactions, type TransactionKind } from "@/db/schema";
import type { Range } from "@/lib/dates";

import type { CurrencyInfo } from "../accounts/queries";

export type TransactionView = {
  id: number;
  kind: TransactionKind;
  amountMinor: number;
  toAmountMinor: number | null;
  occurredAt: Date;
  note: string | null;
  recurringRuleId: number | null;
  account: { id: number; name: string };
  currency: CurrencyInfo;
  toAccount: { id: number; name: string } | null;
  toCurrency: CurrencyInfo | null;
  category: { id: number; name: string; icon: string } | null;
};

export type TransactionFilter = {
  range?: Range;
  kind?: TransactionKind;
  accountId?: number;
  categoryId?: number;
  search?: string;
  limit?: number;
};

const toAccount = alias(accounts, "to_account");
const toCurrency = alias(currencies, "to_currency");

function baseQuery(where: SQL | undefined) {
  return db
    .select({
      id: transactions.id,
      kind: transactions.kind,
      amountMinor: transactions.amountMinor,
      toAmountMinor: transactions.toAmountMinor,
      occurredAt: transactions.occurredAt,
      note: transactions.note,
      recurringRuleId: transactions.recurringRuleId,
      account: { id: accounts.id, name: accounts.name },
      currency: { id: currencies.id, code: currencies.code, symbol: currencies.symbol, decimals: currencies.decimals },
      toAccount: { id: toAccount.id, name: toAccount.name },
      toCurrency: {
        id: toCurrency.id,
        code: toCurrency.code,
        symbol: toCurrency.symbol,
        decimals: toCurrency.decimals,
      },
      category: { id: categories.id, name: categories.name, icon: categories.icon },
    })
    .from(transactions)
    .innerJoin(accounts, eq(transactions.accountId, accounts.id))
    .innerJoin(currencies, eq(accounts.currencyId, currencies.id))
    .leftJoin(toAccount, eq(transactions.toAccountId, toAccount.id))
    .leftJoin(toCurrency, eq(toAccount.currencyId, toCurrency.id))
    .leftJoin(categories, eq(transactions.categoryId, categories.id))
    .where(where)
    .orderBy(desc(transactions.occurredAt), desc(transactions.id));
}

export async function listTransactions(filter: TransactionFilter = {}): Promise<TransactionView[]> {
  const conditions: (SQL | undefined)[] = [
    filter.range ? gte(transactions.occurredAt, filter.range.start) : undefined,
    filter.range ? lt(transactions.occurredAt, filter.range.end) : undefined,
    filter.kind ? eq(transactions.kind, filter.kind) : undefined,
    filter.categoryId ? eq(transactions.categoryId, filter.categoryId) : undefined,
    filter.accountId
      ? or(eq(transactions.accountId, filter.accountId), eq(transactions.toAccountId, filter.accountId))
      : undefined,
    filter.search?.trim() ? like(transactions.note, `%${filter.search.trim()}%`) : undefined,
  ];
  const query = baseQuery(and(...conditions));
  const rows = filter.limit ? await query.limit(filter.limit) : await query;
  return rows as TransactionView[];
}

export async function getTransaction(id: number): Promise<TransactionView | null> {
  const [row] = await baseQuery(eq(transactions.id, id));
  return (row as TransactionView | undefined) ?? null;
}
