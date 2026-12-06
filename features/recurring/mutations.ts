import { eq } from "drizzle-orm";

import { db } from "@/db/client";
import { recurringRules } from "@/db/schema";
import { startOfDay } from "@/lib/dates";
import { UserError } from "@/lib/errors";
import { dueOccurrences, type Schedule } from "@/lib/recurrence";

import { buildTransactionRow } from "../transactions/mutations";
import type { TransactionFormValues } from "../transactions/schema";
import type { ScheduleValues } from "./schedule";

/** First occurrence of the schedule on or after `from`. */
function alignTo(schedule: Omit<Schedule, "nextRunAt">, from: Date): Date {
  return dueOccurrences({ ...schedule, nextRunAt: from }, new Date(from.getTime() - 1)).nextRunAt;
}

/** The form's date is the rule's first occurrence; entries are created by the runner, not here. */
export async function saveRule(values: TransactionFormValues, schedule: ScheduleValues, id?: number) {
  const row = await buildTransactionRow(values);
  const startDate = values.occurredAt;
  if (schedule.endDate && startOfDay(schedule.endDate) < startOfDay(startDate)) {
    throw new UserError("The end date must be on or after the first date.");
  }
  const timing = {
    frequency: schedule.frequency,
    interval: Number(schedule.interval),
    startDate,
    endDate: schedule.endDate,
  };

  const fields = {
    kind: row.kind,
    amountMinor: row.amountMinor,
    toAmountMinor: row.toAmountMinor ?? null,
    accountId: row.accountId,
    toAccountId: row.toAccountId ?? null,
    categoryId: row.categoryId ?? null,
    note: row.note ?? null,
    ...timing,
    paused: schedule.paused,
  };

  if (!id) {
    await db.insert(recurringRules).values({ ...fields, nextRunAt: startDate });
    return;
  }
  const [existing] = await db.select().from(recurringRules).where(eq(recurringRules.id, id));
  if (!existing) throw new UserError("This recurring entry no longer exists.");
  // Never re-create occurrences already added; resume from the later of the old cursor and the new start.
  const from = existing.nextRunAt > startDate ? existing.nextRunAt : startDate;
  await db
    .update(recurringRules)
    .set({ ...fields, nextRunAt: alignTo(timing, from) })
    .where(eq(recurringRules.id, id));
}

export async function setRulePaused(id: number, paused: boolean) {
  await db.update(recurringRules).set({ paused }).where(eq(recurringRules.id, id));
}

/** Entries already created stay; they lose their link to the rule. */
export async function deleteRule(id: number) {
  await db.delete(recurringRules).where(eq(recurringRules.id, id));
}
