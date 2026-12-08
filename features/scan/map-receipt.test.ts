import { describe, expect, it } from "@jest/globals";

import { mapReceipt, type ScanAccount, type ScanCategory } from "./map-receipt";
import type { ReceiptReading } from "./receipt-schema";

const accounts: ScanAccount[] = [
  { id: 1, archivedAt: null, currency: { code: "MMK", decimals: 0 } },
  { id: 2, archivedAt: new Date(), currency: { code: "THB", decimals: 2 } },
  { id: 3, archivedAt: null, currency: { code: "THB", decimals: 2 } },
];
const categories: ScanCategory[] = [
  { id: 10, name: "Food", kind: "expense" },
  { id: 11, name: "Other", kind: "income" },
];
const now = new Date(2026, 11, 6, 18);

const reading = (over: Partial<ReceiptReading> = {}): ReceiptReading => ({
  isReceipt: true,
  kind: "expense",
  total: "1250.50",
  currencyCode: "THB",
  date: "2026-12-04",
  merchant: "7-Eleven",
  categoryName: "Food",
  ...over,
});

describe("mapReceipt", () => {
  it("fills every field it can match", () => {
    expect(mapReceipt(reading(), accounts, categories, now)).toEqual({
      kind: "expense",
      amount: "1250.5",
      accountId: 3,
      categoryId: 10,
      occurredAt: new Date(2026, 11, 4, 12).getTime(),
      note: "7-Eleven",
    });
  });

  it("rounds to the account currency's decimals", () => {
    expect(mapReceipt(reading({ currencyCode: "mmk", total: "15000.4" }), accounts, categories, now)).toMatchObject({
      accountId: 1,
      amount: "15000",
    });
  });

  it("leaves the account empty for a currency with no account", () => {
    const result = mapReceipt(reading({ currencyCode: "USD", total: "9.99" }), accounts, categories, now);
    expect(result.accountId).toBeUndefined();
    expect(result.amount).toBe("9.99");
  });

  it("does not guess an account when the currency is unknown and accounts differ", () => {
    expect(mapReceipt(reading({ currencyCode: null }), accounts, categories, now).accountId).toBeUndefined();
  });

  it("uses the only currency when the slip has none", () => {
    const thbOnly = accounts.filter((a) => a.currency.code === "THB");
    expect(mapReceipt(reading({ currencyCode: null }), thbOnly, categories, now).accountId).toBe(3);
  });

  it("falls back to now for missing, invalid or future dates", () => {
    for (const date of [null, "04/12/2026", "2026-02-31", "2027-01-01"]) {
      expect(mapReceipt(reading({ date }), accounts, categories, now).occurredAt).toBe(now.getTime());
    }
  });

  it("matches categories within the reading's kind only", () => {
    expect(
      mapReceipt(reading({ kind: "income", categoryName: "food" }), accounts, categories, now).categoryId,
    ).toBeUndefined();
    expect(mapReceipt(reading({ kind: "income", categoryName: "other" }), accounts, categories, now).categoryId).toBe(
      11,
    );
  });

  it("drops unreadable or non-positive totals", () => {
    expect(mapReceipt(reading({ total: null }), accounts, categories, now).amount).toBeUndefined();
    expect(mapReceipt(reading({ total: "0" }), accounts, categories, now).amount).toBeUndefined();
  });
});
