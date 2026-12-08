import { sql } from "drizzle-orm";

import type { DbExecutor } from "./client";
import { accounts, budgets, categories, currencies, recurringRules, settings, transactions } from "./schema";

// A bare DELETE takes SQLite's truncate shortcut, which skips the change hook live views listen to.
const everyRow = sql`1 = 1`;

/** Empties every table, children before parents so foreign keys never block a delete. */
export function clearAllTables(tx: DbExecutor) {
  tx.delete(transactions).where(everyRow).run();
  tx.delete(budgets).where(everyRow).run();
  tx.delete(recurringRules).where(everyRow).run();
  tx.delete(accounts).where(everyRow).run();
  tx.delete(categories).where(everyRow).run();
  tx.delete(currencies).where(everyRow).run();
  tx.delete(settings).where(everyRow).run();
}
