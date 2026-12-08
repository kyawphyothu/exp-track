import { and, asc, count, eq, isNotNull, isNull, or, sql } from "drizzle-orm";

import { db, type DbExecutor } from "@/db/client";
import { accounts, currencies, recurringRules, transactions, type AccountType } from "@/db/schema";
import { balanceOf, EMPTY_FLOWS, type AccountFlows } from "@/lib/balance";

export type CurrencyInfo = { id: number; code: string; symbol: string; decimals: number };

export type AccountWithBalance = {
  id: number;
  name: string;
  type: AccountType;
  note: string | null;
  archivedAt: Date | null;
  openingBalanceMinor: number;
  balanceMinor: number;
  currency: CurrencyInfo;
};

/** Per-account money movement, summed in SQL and combined by balanceOf. */
async function accountFlows(executor: DbExecutor = db): Promise<Map<number, AccountFlows>> {
  const outgoing = await executor
    .select({
      accountId: transactions.accountId,
      kind: transactions.kind,
      total: sql<number>`sum(${transactions.amountMinor})`,
    })
    .from(transactions)
    .groupBy(transactions.accountId, transactions.kind);

  const incoming = await executor
    .select({
      accountId: transactions.toAccountId,
      total: sql<number>`sum(coalesce(${transactions.toAmountMinor}, ${transactions.amountMinor}))`,
    })
    .from(transactions)
    .where(and(eq(transactions.kind, "transfer"), isNotNull(transactions.toAccountId)))
    .groupBy(transactions.toAccountId);

  const flows = new Map<number, AccountFlows>();
  const get = (id: number) => {
    let f = flows.get(id);
    if (!f) {
      f = { ...EMPTY_FLOWS };
      flows.set(id, f);
    }
    return f;
  };
  for (const row of outgoing) {
    const f = get(row.accountId);
    if (row.kind === "income") f.incomeMinor += row.total;
    else if (row.kind === "expense") f.expenseMinor += row.total;
    else f.transferOutMinor += row.total;
  }
  for (const row of incoming) {
    if (row.accountId != null) get(row.accountId).transferInMinor += row.total;
  }
  return flows;
}

export async function listAccounts(options: { archived?: boolean } = {}): Promise<AccountWithBalance[]> {
  const rows = await db
    .select({
      account: accounts,
      currency: { id: currencies.id, code: currencies.code, symbol: currencies.symbol, decimals: currencies.decimals },
    })
    .from(accounts)
    .innerJoin(currencies, eq(accounts.currencyId, currencies.id))
    .where(options.archived ? isNotNull(accounts.archivedAt) : isNull(accounts.archivedAt))
    .orderBy(asc(accounts.sortOrder), asc(accounts.name));

  const flows = await accountFlows();
  return rows.map(({ account, currency }) => ({
    id: account.id,
    name: account.name,
    type: account.type,
    note: account.note,
    archivedAt: account.archivedAt,
    openingBalanceMinor: account.openingBalanceMinor,
    balanceMinor: balanceOf(account.openingBalanceMinor, flows.get(account.id) ?? EMPTY_FLOWS),
    currency,
  }));
}

export async function getAccount(id: number): Promise<AccountWithBalance | null> {
  const [row] = await db
    .select({
      account: accounts,
      currency: { id: currencies.id, code: currencies.code, symbol: currencies.symbol, decimals: currencies.decimals },
    })
    .from(accounts)
    .innerJoin(currencies, eq(accounts.currencyId, currencies.id))
    .where(eq(accounts.id, id));
  if (!row) return null;
  const flows = await accountFlows();
  return {
    ...row.account,
    balanceMinor: balanceOf(row.account.openingBalanceMinor, flows.get(id) ?? EMPTY_FLOWS),
    currency: row.currency,
  };
}

export async function accountBalance(id: number, executor: DbExecutor = db): Promise<number> {
  const [row] = await executor
    .select({ opening: accounts.openingBalanceMinor })
    .from(accounts)
    .where(eq(accounts.id, id));
  if (!row) return 0;
  const flows = await accountFlows(executor);
  return balanceOf(row.opening, flows.get(id) ?? EMPTY_FLOWS);
}

export async function accountUsage(id: number): Promise<{ transactions: number; recurring: number }> {
  const [t] = await db
    .select({ n: count() })
    .from(transactions)
    .where(or(eq(transactions.accountId, id), eq(transactions.toAccountId, id)));
  const [r] = await db
    .select({ n: count() })
    .from(recurringRules)
    .where(or(eq(recurringRules.accountId, id), eq(recurringRules.toAccountId, id)));
  return { transactions: t?.n ?? 0, recurring: r?.n ?? 0 };
}

export type CurrencyTotal = { currency: CurrencyInfo; totalMinor: number };

/** Net worth per currency; currencies are never converted into each other. */
export function totalsByCurrency(list: AccountWithBalance[]): CurrencyTotal[] {
  const map = new Map<number, CurrencyTotal>();
  for (const a of list) {
    const entry = map.get(a.currency.id) ?? { currency: a.currency, totalMinor: 0 };
    entry.totalMinor += a.balanceMinor;
    map.set(a.currency.id, entry);
  }
  return [...map.values()].sort((x, y) => x.currency.code.localeCompare(y.currency.code));
}
