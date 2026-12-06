import { relations, sql } from "drizzle-orm";
import {
  check,
  index,
  integer,
  sqliteTable,
  text,
  uniqueIndex,
} from "drizzle-orm/sqlite-core";

export const ACCOUNT_TYPES = ["cash", "bank", "card", "ewallet", "savings", "other"] as const;
export type AccountType = (typeof ACCOUNT_TYPES)[number];

export const CATEGORY_KINDS = ["expense", "income"] as const;
export type CategoryKind = (typeof CATEGORY_KINDS)[number];

export const TRANSACTION_KINDS = ["expense", "income", "transfer"] as const;
export type TransactionKind = (typeof TRANSACTION_KINDS)[number];

export const FREQUENCIES = ["daily", "weekly", "monthly", "yearly"] as const;
export type Frequency = (typeof FREQUENCIES)[number];

const createdAt = () =>
  integer("created_at", { mode: "timestamp_ms" })
    .notNull()
    .$defaultFn(() => new Date());

export const currencies = sqliteTable("currencies", {
  id: integer().primaryKey({ autoIncrement: true }),
  code: text().notNull().unique(),
  name: text().notNull(),
  symbol: text().notNull(),
  decimals: integer().notNull().default(2),
});

export const accounts = sqliteTable(
  "accounts",
  {
    id: integer().primaryKey({ autoIncrement: true }),
    name: text().notNull(),
    type: text({ enum: ACCOUNT_TYPES }).notNull(),
    currencyId: integer("currency_id")
      .notNull()
      .references(() => currencies.id),
    openingBalanceMinor: integer("opening_balance_minor").notNull().default(0),
    note: text(),
    archivedAt: integer("archived_at", { mode: "timestamp_ms" }),
    sortOrder: integer("sort_order").notNull().default(0),
    createdAt: createdAt(),
  },
  (t) => [index("accounts_currency_idx").on(t.currencyId)],
);

export const categories = sqliteTable(
  "categories",
  {
    id: integer().primaryKey({ autoIncrement: true }),
    name: text().notNull(),
    kind: text({ enum: CATEGORY_KINDS }).notNull(),
    icon: text().notNull().default("label"),
    archivedAt: integer("archived_at", { mode: "timestamp_ms" }),
    sortOrder: integer("sort_order").notNull().default(0),
  },
  (t) => [uniqueIndex("categories_name_kind_unique").on(t.name, t.kind)],
);

export const recurringRules = sqliteTable("recurring_rules", {
  id: integer().primaryKey({ autoIncrement: true }),
  kind: text({ enum: TRANSACTION_KINDS }).notNull(),
  amountMinor: integer("amount_minor").notNull(),
  accountId: integer("account_id")
    .notNull()
    .references(() => accounts.id),
  categoryId: integer("category_id").references(() => categories.id),
  toAccountId: integer("to_account_id").references(() => accounts.id),
  toAmountMinor: integer("to_amount_minor"),
  note: text(),
  frequency: text({ enum: FREQUENCIES }).notNull(),
  interval: integer().notNull().default(1),
  startDate: integer("start_date", { mode: "timestamp_ms" }).notNull(),
  nextRunAt: integer("next_run_at", { mode: "timestamp_ms" }).notNull(),
  endDate: integer("end_date", { mode: "timestamp_ms" }),
  paused: integer({ mode: "boolean" }).notNull().default(false),
  createdAt: createdAt(),
});

export const transactions = sqliteTable(
  "transactions",
  {
    id: integer().primaryKey({ autoIncrement: true }),
    kind: text({ enum: TRANSACTION_KINDS }).notNull(),
    amountMinor: integer("amount_minor").notNull(),
    accountId: integer("account_id")
      .notNull()
      .references(() => accounts.id),
    categoryId: integer("category_id").references(() => categories.id),
    toAccountId: integer("to_account_id").references(() => accounts.id),
    // Amount credited to the destination; differs from amountMinor for cross-currency transfers.
    toAmountMinor: integer("to_amount_minor"),
    occurredAt: integer("occurred_at", { mode: "timestamp_ms" }).notNull(),
    note: text(),
    recurringRuleId: integer("recurring_rule_id").references(() => recurringRules.id, {
      onDelete: "set null",
    }),
    createdAt: createdAt(),
    updatedAt: integer("updated_at", { mode: "timestamp_ms" })
      .notNull()
      .$defaultFn(() => new Date())
      .$onUpdateFn(() => new Date()),
  },
  (t) => [
    index("transactions_occurred_idx").on(t.occurredAt),
    index("transactions_account_idx").on(t.accountId),
    index("transactions_to_account_idx").on(t.toAccountId),
    index("transactions_category_idx").on(t.categoryId),
    check("transactions_amount_positive", sql`amount_minor > 0`),
  ],
);

export const budgets = sqliteTable(
  "budgets",
  {
    id: integer().primaryKey({ autoIncrement: true }),
    categoryId: integer("category_id")
      .notNull()
      .references(() => categories.id, { onDelete: "cascade" }),
    currencyId: integer("currency_id")
      .notNull()
      .references(() => currencies.id),
    amountMinor: integer("amount_minor").notNull(),
  },
  (t) => [uniqueIndex("budgets_category_currency_unique").on(t.categoryId, t.currencyId)],
);

export const settings = sqliteTable("settings", {
  key: text().primaryKey(),
  value: text().notNull(),
});

export const accountsRelations = relations(accounts, ({ one }) => ({
  currency: one(currencies, { fields: [accounts.currencyId], references: [currencies.id] }),
}));

export const transactionsRelations = relations(transactions, ({ one }) => ({
  account: one(accounts, { fields: [transactions.accountId], references: [accounts.id] }),
  toAccount: one(accounts, { fields: [transactions.toAccountId], references: [accounts.id] }),
  category: one(categories, { fields: [transactions.categoryId], references: [categories.id] }),
}));

export type Currency = typeof currencies.$inferSelect;
export type NewCurrency = typeof currencies.$inferInsert;
export type Account = typeof accounts.$inferSelect;
export type NewAccount = typeof accounts.$inferInsert;
export type Category = typeof categories.$inferSelect;
export type NewCategory = typeof categories.$inferInsert;
export type Transaction = typeof transactions.$inferSelect;
export type NewTransaction = typeof transactions.$inferInsert;
export type Budget = typeof budgets.$inferSelect;
export type RecurringRule = typeof recurringRules.$inferSelect;
export type NewRecurringRule = typeof recurringRules.$inferInsert;
