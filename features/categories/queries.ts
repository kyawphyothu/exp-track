import { and, asc, count, eq, isNull } from "drizzle-orm";

import { db } from "@/db/client";
import { categories, recurringRules, transactions, type CategoryKind } from "@/db/schema";

export function listCategories(kind?: CategoryKind, includeArchived = false) {
  const filters = [
    kind ? eq(categories.kind, kind) : undefined,
    includeArchived ? undefined : isNull(categories.archivedAt),
  ].filter((f) => f !== undefined);
  return db
    .select()
    .from(categories)
    .where(filters.length ? and(...filters) : undefined)
    .orderBy(asc(categories.sortOrder), asc(categories.name));
}

export async function getCategory(id: number) {
  const [row] = await db.select().from(categories).where(eq(categories.id, id));
  return row ?? null;
}

export async function categoryUsage(id: number): Promise<number> {
  const [t] = await db.select({ n: count() }).from(transactions).where(eq(transactions.categoryId, id));
  const [r] = await db.select({ n: count() }).from(recurringRules).where(eq(recurringRules.categoryId, id));
  return (t?.n ?? 0) + (r?.n ?? 0);
}

