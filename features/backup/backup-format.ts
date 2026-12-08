import { z } from "zod";

import { ACCOUNT_TYPES, CATEGORY_KINDS, FREQUENCIES, TRANSACTION_KINDS } from "@/db/schema";

export const BACKUP_VERSION = 1;

const id = z.number().int().positive();
const minor = z.number().int();
// Dates travel as epoch milliseconds so the file never depends on time-zone parsing.
const timestamp = z
  .number()
  .int()
  .transform((ms) => new Date(ms));
const optionalTimestamp = timestamp.nullable();

export const backupSchema = z.object({
  // The app was called Ledger when this format shipped; keeping the tag keeps old backups restorable.
  app: z.literal("ledger"),
  version: z.literal(BACKUP_VERSION),
  exportedAt: z.number().int(),
  currencies: z.array(
    z.object({
      id,
      code: z.string().min(1),
      name: z.string(),
      symbol: z.string(),
      decimals: z.number().int().min(0).max(4),
    }),
  ),
  categories: z.array(
    z.object({
      id,
      name: z.string().min(1),
      kind: z.enum(CATEGORY_KINDS),
      icon: z.string(),
      archivedAt: optionalTimestamp,
      sortOrder: z.number().int(),
    }),
  ),
  accounts: z.array(
    z.object({
      id,
      name: z.string().min(1),
      type: z.enum(ACCOUNT_TYPES),
      currencyId: id,
      openingBalanceMinor: minor,
      note: z.string().nullable(),
      archivedAt: optionalTimestamp,
      sortOrder: z.number().int(),
      createdAt: timestamp,
    }),
  ),
  recurringRules: z.array(
    z.object({
      id,
      kind: z.enum(TRANSACTION_KINDS),
      amountMinor: minor.positive(),
      accountId: id,
      categoryId: id.nullable(),
      toAccountId: id.nullable(),
      toAmountMinor: minor.nullable(),
      note: z.string().nullable(),
      frequency: z.enum(FREQUENCIES),
      interval: z.number().int().min(1),
      startDate: timestamp,
      nextRunAt: timestamp,
      endDate: optionalTimestamp,
      paused: z.boolean(),
      createdAt: timestamp,
    }),
  ),
  transactions: z.array(
    z.object({
      id,
      kind: z.enum(TRANSACTION_KINDS),
      amountMinor: minor.positive(),
      accountId: id,
      categoryId: id.nullable(),
      toAccountId: id.nullable(),
      toAmountMinor: minor.nullable(),
      occurredAt: timestamp,
      note: z.string().nullable(),
      recurringRuleId: id.nullable(),
      createdAt: timestamp,
      updatedAt: timestamp,
    }),
  ),
  budgets: z.array(z.object({ id, categoryId: id, currencyId: id, amountMinor: minor.positive() })),
  settings: z.array(z.object({ key: z.string(), value: z.string() })),
});

export type Backup = z.infer<typeof backupSchema>;
