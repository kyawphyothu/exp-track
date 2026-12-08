import { asc, eq } from "drizzle-orm";
import { alias } from "drizzle-orm/sqlite-core";

import { db } from "@/db/client";
import { accounts, categories, currencies, recurringRules, type Frequency, type TransactionKind } from "@/db/schema";

import type { CurrencyInfo } from "../accounts/queries";

export type RuleStatus = "active" | "paused" | "ended" | "account-archived";

export type RuleView = {
  id: number;
  kind: TransactionKind;
  amountMinor: number;
  toAmountMinor: number | null;
  note: string | null;
  frequency: Frequency;
  interval: number;
  startDate: Date;
  nextRunAt: Date;
  endDate: Date | null;
  paused: boolean;
  account: { id: number; name: string; archivedAt: Date | null };
  currency: CurrencyInfo;
  toAccount: { id: number; name: string; archivedAt: Date | null } | null;
  toCurrency: CurrencyInfo | null;
  category: { id: number; name: string; icon: string } | null;
  status: RuleStatus;
};

const toAccount = alias(accounts, "to_account");
const toCurrency = alias(currencies, "to_currency");

function statusOf(rule: Omit<RuleView, "status">): RuleStatus {
  if (rule.endDate && rule.nextRunAt.getTime() > rule.endDate.getTime()) return "ended";
  if (rule.account.archivedAt || rule.toAccount?.archivedAt) return "account-archived";
  if (rule.paused) return "paused";
  return "active";
}

async function selectRules(id?: number): Promise<RuleView[]> {
  const rows = await db
    .select({
      id: recurringRules.id,
      kind: recurringRules.kind,
      amountMinor: recurringRules.amountMinor,
      toAmountMinor: recurringRules.toAmountMinor,
      note: recurringRules.note,
      frequency: recurringRules.frequency,
      interval: recurringRules.interval,
      startDate: recurringRules.startDate,
      nextRunAt: recurringRules.nextRunAt,
      endDate: recurringRules.endDate,
      paused: recurringRules.paused,
      account: { id: accounts.id, name: accounts.name, archivedAt: accounts.archivedAt },
      currency: { id: currencies.id, code: currencies.code, symbol: currencies.symbol, decimals: currencies.decimals },
      toAccount: { id: toAccount.id, name: toAccount.name, archivedAt: toAccount.archivedAt },
      toCurrency: {
        id: toCurrency.id,
        code: toCurrency.code,
        symbol: toCurrency.symbol,
        decimals: toCurrency.decimals,
      },
      category: { id: categories.id, name: categories.name, icon: categories.icon },
    })
    .from(recurringRules)
    .innerJoin(accounts, eq(recurringRules.accountId, accounts.id))
    .innerJoin(currencies, eq(accounts.currencyId, currencies.id))
    .leftJoin(toAccount, eq(recurringRules.toAccountId, toAccount.id))
    .leftJoin(toCurrency, eq(toAccount.currencyId, toCurrency.id))
    .leftJoin(categories, eq(recurringRules.categoryId, categories.id))
    .where(id === undefined ? undefined : eq(recurringRules.id, id))
    .orderBy(asc(recurringRules.nextRunAt));
  return rows.map((r) => ({ ...r, status: statusOf(r) }));
}

export function listRules() {
  return selectRules();
}

export async function getRule(id: number): Promise<RuleView | null> {
  const [row] = await selectRules(id);
  return row ?? null;
}

/** Active rules due soonest, for the overview. */
export async function upcomingRules(limit: number) {
  const rules = await selectRules();
  return rules.filter((r) => r.status === "active").slice(0, limit);
}

export function ruleTitle(rule: Pick<RuleView, "kind" | "note" | "category" | "toAccount">) {
  if (rule.note) return rule.note;
  if (rule.kind === "transfer") return `Transfer to ${rule.toAccount?.name ?? "deleted account"}`;
  return rule.category?.name ?? "Uncategorized";
}
