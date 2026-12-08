import { daysInMonth } from "./dates";

export type Frequency = "daily" | "weekly" | "monthly" | "yearly";

export type Schedule = {
  frequency: Frequency;
  interval: number;
  startDate: Date;
  nextRunAt: Date;
  endDate: Date | null;
};

/** The n-th occurrence (0-based). Month-end starts clamp, so Jan 31 monthly gives Feb 28. */
export function occurrenceAt(start: Date, frequency: Frequency, interval: number, n: number): Date {
  const step = n * interval;
  const time: [number, number, number, number] = [
    start.getHours(),
    start.getMinutes(),
    start.getSeconds(),
    start.getMilliseconds(),
  ];
  switch (frequency) {
    case "daily":
      return new Date(start.getFullYear(), start.getMonth(), start.getDate() + step, ...time);
    case "weekly":
      return new Date(start.getFullYear(), start.getMonth(), start.getDate() + step * 7, ...time);
    case "monthly": {
      const target = new Date(start.getFullYear(), start.getMonth() + step, 1);
      const day = Math.min(start.getDate(), daysInMonth(target.getFullYear(), target.getMonth()));
      return new Date(target.getFullYear(), target.getMonth(), day, ...time);
    }
    case "yearly": {
      const year = start.getFullYear() + step;
      const day = Math.min(start.getDate(), daysInMonth(year, start.getMonth()));
      return new Date(year, start.getMonth(), day, ...time);
    }
  }
}

export type DueResult = {
  due: Date[];
  /** First occurrence not yet created. */
  nextRunAt: Date;
  finished: boolean;
};

/** Occurrences from `nextRunAt` up to `now`, capped so a long-dormant rule cannot flood the ledger. */
export function dueOccurrences(schedule: Schedule, now: Date, cap = 400): DueResult {
  const { frequency, interval, startDate, nextRunAt, endDate } = schedule;
  let n = 0;
  let current = occurrenceAt(startDate, frequency, interval, n);
  while (current.getTime() < nextRunAt.getTime()) {
    n += 1;
    current = occurrenceAt(startDate, frequency, interval, n);
  }

  const due: Date[] = [];
  const limit = endDate ? Math.min(now.getTime(), endDate.getTime()) : now.getTime();
  while (current.getTime() <= limit && due.length < cap) {
    due.push(current);
    n += 1;
    current = occurrenceAt(startDate, frequency, interval, n);
  }

  const finished = endDate !== null && current.getTime() > endDate.getTime();
  return { due, nextRunAt: current, finished };
}

const UNIT: Record<Frequency, [string, string]> = {
  daily: ["day", "days"],
  weekly: ["week", "weeks"],
  monthly: ["month", "months"],
  yearly: ["year", "years"],
};

export function describeFrequency(frequency: Frequency, interval: number): string {
  const [one, many] = UNIT[frequency];
  return interval === 1 ? `Every ${one}` : `Every ${interval} ${many}`;
}
