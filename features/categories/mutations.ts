import { and, eq, ne } from "drizzle-orm";

import { db } from "@/db/client";
import { categories } from "@/db/schema";
import { UserError } from "@/lib/errors";

import { categoryUsage } from "./queries";
import type { CategoryFormValues } from "./schema";

async function assertNameFree(values: CategoryFormValues, exceptId?: number) {
  const clash = await db
    .select({ id: categories.id })
    .from(categories)
    .where(
      and(
        eq(categories.kind, values.kind),
        eq(categories.name, values.name),
        exceptId ? ne(categories.id, exceptId) : undefined,
      ),
    );
  if (clash.length) throw new UserError(`You already have a ${values.kind} category called “${values.name}”.`);
}

export async function createCategory(values: CategoryFormValues) {
  await assertNameFree(values);
  const [row] = await db.insert(categories).values(values).returning({ id: categories.id });
  return row.id;
}

export async function updateCategory(id: number, values: CategoryFormValues) {
  await assertNameFree(values, id);
  await db.update(categories).set({ name: values.name, icon: values.icon }).where(eq(categories.id, id));
}

export async function setCategoryArchived(id: number, archived: boolean) {
  await db
    .update(categories)
    .set({ archivedAt: archived ? new Date() : null })
    .where(eq(categories.id, id));
}

/** Deletes only unused categories; used ones should be archived to keep history intact. */
export async function deleteCategory(id: number) {
  if ((await categoryUsage(id)) > 0) {
    throw new UserError("Transactions use this category. Archive it instead to keep their history.");
  }
  await db.delete(categories).where(eq(categories.id, id));
}
