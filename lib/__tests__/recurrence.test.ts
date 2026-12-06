import { describe, expect, it } from "@jest/globals";

import { describeFrequency, dueOccurrences, occurrenceAt } from "../recurrence";

const d = (y: number, m: number, day: number) => new Date(y, m - 1, day, 9, 0, 0);

describe("occurrenceAt", () => {
  it("clamps month-end starts to shorter months", () => {
    const start = d(2026, 1, 31);
    expect(occurrenceAt(start, "monthly", 1, 1)).toEqual(d(2026, 2, 28));
    expect(occurrenceAt(start, "monthly", 1, 2)).toEqual(d(2026, 3, 31));
  });

  it("handles leap-day yearly rules", () => {
    expect(occurrenceAt(d(2024, 2, 29), "yearly", 1, 1)).toEqual(d(2025, 2, 28));
    expect(occurrenceAt(d(2024, 2, 29), "yearly", 1, 4)).toEqual(d(2028, 2, 29));
  });

  it("steps weeks and intervals", () => {
    expect(occurrenceAt(d(2026, 1, 1), "weekly", 2, 1)).toEqual(d(2026, 1, 15));
    expect(occurrenceAt(d(2026, 1, 1), "daily", 3, 2)).toEqual(d(2026, 1, 7));
  });
});

describe("dueOccurrences", () => {
  const base = {
    frequency: "monthly" as const,
    interval: 1,
    startDate: d(2026, 1, 15),
    nextRunAt: d(2026, 1, 15),
    endDate: null,
  };

  it("returns every missed occurrence up to now and the next run", () => {
    const result = dueOccurrences(base, d(2026, 4, 1));
    expect(result.due).toEqual([d(2026, 1, 15), d(2026, 2, 15), d(2026, 3, 15)]);
    expect(result.nextRunAt).toEqual(d(2026, 4, 15));
    expect(result.finished).toBe(false);
  });

  it("resumes from nextRunAt without duplicating", () => {
    const result = dueOccurrences({ ...base, nextRunAt: d(2026, 3, 15) }, d(2026, 4, 1));
    expect(result.due).toEqual([d(2026, 3, 15)]);
  });

  it("stops at the end date and reports finished", () => {
    const result = dueOccurrences({ ...base, endDate: d(2026, 2, 20) }, d(2026, 6, 1));
    expect(result.due).toHaveLength(2);
    expect(result.finished).toBe(true);
  });

  it("respects the cap", () => {
    const daily = { ...base, frequency: "daily" as const };
    expect(dueOccurrences(daily, d(2027, 1, 1), 10).due).toHaveLength(10);
  });

  it("includes a first run that carries milliseconds", () => {
    const start = new Date(2026, 11, 5, 11, 21, 4, 532);
    const result = dueOccurrences({ ...base, startDate: start, nextRunAt: start }, new Date(2026, 11, 5, 11, 21, 5));
    expect(result.due).toEqual([start]);
    expect(result.nextRunAt).toEqual(new Date(2027, 0, 5, 11, 21, 4, 532));
  });

  it("returns nothing before the first run", () => {
    expect(dueOccurrences(base, d(2026, 1, 10)).due).toEqual([]);
  });
});

describe("describeFrequency", () => {
  it("reads naturally", () => {
    expect(describeFrequency("monthly", 1)).toBe("Every month");
    expect(describeFrequency("weekly", 2)).toBe("Every 2 weeks");
  });
});
