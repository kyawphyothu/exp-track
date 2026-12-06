import { and, eq } from "drizzle-orm";

import { addMonths, startOfMonth } from "@/lib/dates";

import { db } from "./client";
import { accounts, budgets, categories, currencies, recurringRules, transactions, type CategoryKind } from "./schema";

/** Development only: fills an empty ledger with three months of plausible entries. */
export function loadSampleData() {
  const currency = (code: string) => {
    const row = db.select().from(currencies).where(eq(currencies.code, code)).get();
    if (!row) throw new Error(`Seed currency ${code} is missing.`);
    return row.id;
  };
  const category = (name: string, kind: CategoryKind) => {
    const row = db
      .select()
      .from(categories)
      .where(and(eq(categories.name, name), eq(categories.kind, kind)))
      .get();
    if (!row) throw new Error(`Seed category ${name} is missing.`);
    return row.id;
  };

  db.transaction((tx) => {
    const mmk = currency("MMK");
    const usd = currency("USD");
    const insertAccount = (name: string, type: "cash" | "bank" | "ewallet", currencyId: number, opening: number) =>
      tx
        .insert(accounts)
        .values({ name, type, currencyId, openingBalanceMinor: opening })
        .returning({ id: accounts.id })
        .get().id;

    const wallet = insertAccount("Wallet", "cash", mmk, 150_000);
    const kbz = insertAccount("KBZ Bank", "bank", mmk, 2_400_000);
    const wave = insertAccount("Wave Pay", "ewallet", mmk, 80_000);
    const dollars = insertAccount("USD savings", "bank", usd, 120_000);

    const thisMonth = startOfMonth(new Date());
    const day = (monthsAgo: number, d: number, h = 12) => {
      const m = addMonths(thisMonth, -monthsAgo);
      return new Date(m.getFullYear(), m.getMonth(), d, h);
    };
    const now = Date.now();
    const rows: (typeof transactions.$inferInsert)[] = [];
    const add = (row: typeof transactions.$inferInsert) => {
      if (row.occurredAt.getTime() <= now) rows.push(row);
    };

    for (let ago = 2; ago >= 0; ago--) {
      add({
        kind: "income",
        amountMinor: 1_800_000,
        accountId: kbz,
        categoryId: category("Salary", "income"),
        occurredAt: day(ago, 1, 9),
      });
      add({
        kind: "expense",
        amountMinor: 450_000,
        accountId: kbz,
        categoryId: category("Rent", "expense"),
        occurredAt: day(ago, 2),
        note: "Apartment",
      });
      add({
        kind: "transfer",
        amountMinor: 300_000,
        toAmountMinor: 300_000,
        accountId: kbz,
        toAccountId: wallet,
        occurredAt: day(ago, 3),
        note: "ATM",
      });
      add({
        kind: "expense",
        amountMinor: 38_000,
        accountId: wave,
        categoryId: category("Bills", "expense"),
        occurredAt: day(ago, 5),
        note: "Phone plan",
      });
      for (let d = 4; d <= 27; d += 3) {
        add({
          kind: "expense",
          amountMinor: 6_500 + ((d * 1_300) % 9_000),
          accountId: wallet,
          categoryId: category("Food", "expense"),
          occurredAt: day(ago, d, 13),
        });
      }
      add({
        kind: "expense",
        amountMinor: 12_000,
        accountId: wallet,
        categoryId: category("Transport", "expense"),
        occurredAt: day(ago, 9, 8),
        note: "Taxi",
      });
      add({
        kind: "expense",
        amountMinor: 65_000,
        accountId: wave,
        categoryId: category("Shopping", "expense"),
        occurredAt: day(ago, 14),
      });
      add({
        kind: "income",
        amountMinor: 25_000,
        accountId: dollars,
        categoryId: category("Freelance", "income"),
        occurredAt: day(ago, 18),
        note: "Logo job",
      });
    }
    tx.insert(transactions).values(rows).run();

    tx.insert(budgets)
      .values({ categoryId: category("Food", "expense"), currencyId: mmk, amountMinor: 120_000 })
      .run();
    tx.insert(budgets)
      .values({ categoryId: category("Shopping", "expense"), currencyId: mmk, amountMinor: 80_000 })
      .run();

    const next = addMonths(thisMonth, 1);
    tx.insert(recurringRules)
      .values({
        kind: "expense",
        amountMinor: 38_000,
        accountId: wave,
        categoryId: category("Bills", "expense"),
        note: "Phone plan",
        frequency: "monthly",
        interval: 1,
        startDate: new Date(next.getFullYear(), next.getMonth(), 5, 12),
        nextRunAt: new Date(next.getFullYear(), next.getMonth(), 5, 12),
      })
      .run();
  });
}
