import { describe, expect, it } from "@jest/globals";

import type { TransactionView } from "@/features/transactions/queries";

import { percentLabel, spendingByCategory } from "./category-split";

const mmk = { id: 1, code: "MMK", decimals: 0 } as TransactionView["currency"];
const thb = { id: 2, code: "THB", decimals: 2 } as TransactionView["currency"];

function row(
  amountMinor: number,
  category: string | null,
  kind: TransactionView["kind"] = "expense",
  currency = mmk,
): TransactionView {
  return {
    id: Math.random(),
    kind,
    amountMinor,
    toAmountMinor: null,
    occurredAt: new Date(2026, 11, 1),
    note: null,
    recurringRuleId: null,
    account: { id: 1, name: "Wallet" },
    currency,
    toAccount: null,
    toCurrency: null,
    category: category ? { id: category.length, name: category, icon: "label" } : null,
  };
}

describe("spendingByCategory", () => {
  it("adds up expenses per category, largest first", () => {
    const rows = [row(100, "Food"), row(50, "Bus"), row(30, "Food")];
    expect(spendingByCategory(rows, mmk.id)).toEqual([
      { key: "4", name: "Food", minor: 130 },
      { key: "3", name: "Bus", minor: 50 },
    ]);
  });

  it("ignores income, transfers and other currencies", () => {
    const rows = [
      row(100, "Food"),
      row(500, "Pay", "income"),
      row(70, null, "transfer"),
      row(900, "Food", "expense", thb),
    ];
    expect(spendingByCategory(rows, mmk.id)).toEqual([{ key: "4", name: "Food", minor: 100 }]);
  });

  it("names entries without a category", () => {
    expect(spendingByCategory([row(10, null)], mmk.id)[0].name).toBe("No category");
  });

  it("folds everything past the limit into Other", () => {
    const names = ["A", "BB", "CCC", "DDDD", "EEEEE", "FFFFFF", "GGGGGGG"];
    const rows = names.map((n, i) => row(100 - i, n));
    const slices = spendingByCategory(rows, mmk.id, 5);
    expect(slices).toHaveLength(6);
    expect(slices[5]).toEqual({ key: "other", name: "Other", minor: 95 + 94, other: true });
  });
});

describe("percentLabel", () => {
  it("rounds to a whole percent", () => expect(percentLabel(1, 3)).toBe("33%"));
  it("never shows a real slice as 0%", () => expect(percentLabel(1, 1000)).toBe("<1%"));
  it("copes with an empty total", () => expect(percentLabel(0, 0)).toBe("0%"));
});
