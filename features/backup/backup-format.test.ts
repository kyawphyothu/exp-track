import { describe, expect, it } from "@jest/globals";

import { backupSchema } from "./backup-format";

const minimal = {
  app: "ledger",
  version: 1,
  exportedAt: 1_767_225_600_000,
  currencies: [{ id: 1, code: "MMK", name: "Myanmar kyat", symbol: "K", decimals: 0 }],
  categories: [{ id: 1, name: "Food", kind: "expense", icon: "restaurant", archivedAt: null, sortOrder: 0 }],
  accounts: [
    {
      id: 1,
      name: "Wallet",
      type: "cash",
      currencyId: 1,
      openingBalanceMinor: 5000,
      note: null,
      archivedAt: null,
      sortOrder: 0,
      createdAt: 1_767_225_600_000,
    },
  ],
  recurringRules: [],
  transactions: [
    {
      id: 1,
      kind: "expense",
      amountMinor: 2500,
      accountId: 1,
      categoryId: 1,
      toAccountId: null,
      toAmountMinor: null,
      occurredAt: 1_767_312_000_000,
      note: "Lunch",
      recurringRuleId: null,
      createdAt: 1_767_312_000_000,
      updatedAt: 1_767_312_000_000,
    },
  ],
  budgets: [],
  settings: [{ key: "theme", value: "dark" }],
};

describe("backupSchema", () => {
  it("reads a valid backup and turns timestamps into dates", () => {
    const parsed = backupSchema.parse(minimal);
    expect(parsed.transactions[0]?.occurredAt).toBeInstanceOf(Date);
    expect(parsed.transactions[0]?.occurredAt.getTime()).toBe(1_767_312_000_000);
  });

  it("rejects a file from another app", () => {
    expect(backupSchema.safeParse({ ...minimal, app: "other" }).success).toBe(false);
  });

  it("rejects a newer format version", () => {
    expect(backupSchema.safeParse({ ...minimal, version: 2 }).success).toBe(false);
  });

  it("rejects a zero amount, which the ledger table forbids", () => {
    const bad = { ...minimal, transactions: [{ ...minimal.transactions[0], amountMinor: 0 }] };
    expect(backupSchema.safeParse(bad).success).toBe(false);
  });
});
