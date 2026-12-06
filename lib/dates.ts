export type Range = { start: Date; end: Date };

export function startOfDay(date: Date): Date {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate());
}

export function startOfMonth(date: Date): Date {
  return new Date(date.getFullYear(), date.getMonth(), 1);
}

export function addMonths(date: Date, months: number): Date {
  return new Date(date.getFullYear(), date.getMonth() + months, 1);
}

/** Calendar month containing `date`; `end` is exclusive. */
export function monthRange(date: Date): Range {
  const start = startOfMonth(date);
  return { start, end: addMonths(start, 1) };
}

export function isSameMonth(a: Date, b: Date): boolean {
  return a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth();
}

export function daysInMonth(year: number, month: number): number {
  return new Date(year, month + 1, 0).getDate();
}

export function dayKey(date: Date): string {
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${date.getFullYear()}-${m}-${d}`;
}

const monthFormat = new Intl.DateTimeFormat("en-US", { month: "long", year: "numeric" });
const shortMonthFormat = new Intl.DateTimeFormat("en-US", { month: "short" });
const dayFormat = new Intl.DateTimeFormat("en-US", { weekday: "short", day: "numeric", month: "short" });
const fullDateFormat = new Intl.DateTimeFormat("en-US", { day: "numeric", month: "short", year: "numeric" });

export function formatMonth(date: Date): string {
  return monthFormat.format(date);
}

export function formatShortMonth(date: Date): string {
  return shortMonthFormat.format(date);
}

export function formatDate(date: Date): string {
  return fullDateFormat.format(date);
}

/** "Today", "Yesterday", or "Tue, 3 Dec". */
export function formatDayHeading(date: Date, now: Date = new Date()): string {
  const today = startOfDay(now).getTime();
  const day = startOfDay(date).getTime();
  if (day === today) return "Today";
  if (day === today - 86_400_000) return "Yesterday";
  return dayFormat.format(date);
}

/** Keeps the calendar day of `day` and the clock time of `time`. */
export function withTimeOf(day: Date, time: Date): Date {
  return new Date(
    day.getFullYear(),
    day.getMonth(),
    day.getDate(),
    time.getHours(),
    time.getMinutes(),
    time.getSeconds(),
  );
}
