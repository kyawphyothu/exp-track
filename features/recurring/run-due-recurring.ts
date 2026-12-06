import { and, eq, lte } from "drizzle-orm";

import { db } from "@/db/client";
import { accounts, recurringRules, transactions } from "@/db/schema";
import { dueOccurrences } from "@/lib/recurrence";

/** Creates every entry that came due since the last run. Returns how many were added. */
export function runDueRecurring(now: Date = new Date()): number {
  const rules = db
    .select()
    .from(recurringRules)
    .where(and(eq(recurringRules.paused, false), lte(recurringRules.nextRunAt, now)))
    .all();
  if (rules.length === 0) return 0;

  const archived = new Set(
    db
      .select({ id: accounts.id, archivedAt: accounts.archivedAt })
      .from(accounts)
      .all()
      .filter((a) => a.archivedAt)
      .map((a) => a.id),
  );

  let created = 0;
  for (const rule of rules) {
    if (archived.has(rule.accountId) || (rule.toAccountId && archived.has(rule.toAccountId))) continue;
    const { due, nextRunAt } = dueOccurrences(rule, now);
    // expo-sqlite transactions are synchronous: every statement inside must use .run(), never await.
    db.transaction((tx) => {
      for (const occurredAt of due) {
        tx.insert(transactions)
          .values({
            kind: rule.kind,
            amountMinor: rule.amountMinor,
            toAmountMinor: rule.toAmountMinor,
            accountId: rule.accountId,
            toAccountId: rule.toAccountId,
            categoryId: rule.categoryId,
            note: rule.note,
            occurredAt,
            recurringRuleId: rule.id,
          })
          .run();
      }
      tx.update(recurringRules).set({ nextRunAt }).where(eq(recurringRules.id, rule.id)).run();
    });
    created += due.length;
  }
  return created;
}
