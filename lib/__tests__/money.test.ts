import { describe, expect, it } from "@jest/globals";

import { formatMoney, minorToInput, parseAmount, share } from "../money";

const usd = { symbol: "$", decimals: 2 };
const kyat = { symbol: "K", decimals: 0 };

describe("parseAmount", () => {
  it("parses whole and fractional input into minor units", () => {
    expect(parseAmount("12", 2)).toEqual({ ok: true, minor: 1200 });
    expect(parseAmount("1,234.5", 2)).toEqual({ ok: true, minor: 123450 });
    expect(parseAmount(".05", 2)).toEqual({ ok: true, minor: 5 });
    expect(parseAmount("15000", 0)).toEqual({ ok: true, minor: 15000 });
  });

  it("rejects bad input with a reason", () => {
    expect(parseAmount("", 2).ok).toBe(false);
    expect(parseAmount("abc", 2).ok).toBe(false);
    expect(parseAmount("1.2.3", 2).ok).toBe(false);
    expect(parseAmount("-5", 2).ok).toBe(false);
    expect(parseAmount("1.234", 2)).toEqual({ ok: false, error: "Use at most 2 decimal places" });
    expect(parseAmount("1.5", 0)).toEqual({ ok: false, error: "This currency has no decimals" });
  });

  it("avoids float drift", () => {
    expect(parseAmount("0.29", 2)).toEqual({ ok: true, minor: 29 });
    expect(parseAmount("1.10", 2)).toEqual({ ok: true, minor: 110 });
  });
});

describe("minorToInput", () => {
  it("round-trips with parseAmount", () => {
    for (const value of [0, 5, 110, 123450, 99]) {
      const text = minorToInput(value, 2);
      expect(parseAmount(text, 2)).toEqual({ ok: true, minor: value });
    }
    expect(minorToInput(123450, 2)).toBe("1234.5");
    expect(minorToInput(15000, 0)).toBe("15000");
  });
});

describe("formatMoney", () => {
  it("formats with grouping, decimals and symbol spacing", () => {
    expect(formatMoney(123450, usd)).toBe("$1,234.50");
    expect(formatMoney(15000, kyat)).toBe("K 15,000");
    expect(formatMoney(-300, usd)).toBe("−$3.00");
    expect(formatMoney(300, usd, "always")).toBe("+$3.00");
    expect(formatMoney(-300, usd, "never")).toBe("$3.00");
    expect(formatMoney(0, usd, "always")).toBe("$0.00");
  });
});

describe("share", () => {
  it("clamps to 0..1 and handles zero totals", () => {
    expect(share(5, 10)).toBe(0.5);
    expect(share(5, 0)).toBe(0);
    expect(share(15, 10)).toBe(1);
  });
});
