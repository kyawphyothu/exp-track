import { describe, expect, it } from "@jest/globals";

import { balanceOf, EMPTY_FLOWS } from "../balance";
import { toCsv } from "../csv";
import { dayKey, formatDayHeading, monthRange } from "../dates";
import { plural } from "../plural";

describe("monthRange", () => {
  it("spans the calendar month with an exclusive end", () => {
    const { start, end } = monthRange(new Date(2026, 11, 5, 14));
    expect(start).toEqual(new Date(2026, 11, 1));
    expect(end).toEqual(new Date(2027, 0, 1));
  });
});

describe("formatDayHeading", () => {
  const now = new Date(2026, 11, 5, 10);
  it("names today and yesterday", () => {
    expect(formatDayHeading(new Date(2026, 11, 5, 23), now)).toBe("Today");
    expect(formatDayHeading(new Date(2026, 11, 4, 1), now)).toBe("Yesterday");
    expect(dayKey(new Date(2026, 0, 2))).toBe("2026-01-02");
  });
});

describe("toCsv", () => {
  it("quotes cells that need it", () => {
    expect(toCsv([["a", 'say "hi"', "x,y", null]])).toBe('a,"say ""hi""","x,y",');
  });
});

describe("balanceOf", () => {
  it("adds income and transfers in, subtracts expenses and transfers out", () => {
    expect(balanceOf(1000, { incomeMinor: 500, expenseMinor: 200, transferOutMinor: 300, transferInMinor: 50 })).toBe(
      1050,
    );
    expect(balanceOf(0, EMPTY_FLOWS)).toBe(0);
  });
});

describe("plural", () => {
  it("picks the word form by count", () => {
    expect(plural(1, "entry", "entries")).toBe("1 entry");
    expect(plural(0, "entry", "entries")).toBe("0 entries");
    expect(plural(3, "account", "accounts")).toBe("3 accounts");
  });
});
