import { File, Paths } from "expo-file-system";
import * as Sharing from "expo-sharing";

import { db } from "@/db/client";
import { accounts, budgets, categories, currencies, recurringRules, settings, transactions } from "@/db/schema";
import { dayKey } from "@/lib/dates";
import { toCsv } from "@/lib/csv";
import { UserError } from "@/lib/errors";
import { minorToInput } from "@/lib/money";

import { listTransactions } from "../transactions/queries";
import { BACKUP_VERSION } from "./backup-format";

async function shareText(fileName: string, content: string, mimeType: string, dialogTitle: string) {
  if (!(await Sharing.isAvailableAsync())) throw new UserError("Sharing is not available on this device.");
  const file = new File(Paths.cache, fileName);
  if (file.exists) file.delete();
  file.create();
  await file.write(content);
  await Sharing.shareAsync(file.uri, { mimeType, dialogTitle });
}

/** One row per entry, amounts in major units so spreadsheets read them as numbers. */
export async function exportCsv(): Promise<number> {
  const rows = await listTransactions();
  if (rows.length === 0) throw new UserError("There are no entries to export yet.");
  const header = [
    "Date",
    "Type",
    "Amount",
    "Currency",
    "Account",
    "Category",
    "To account",
    "Amount received",
    "Received currency",
    "Note",
  ];
  const body = rows.map((t) => [
    dayKey(t.occurredAt),
    t.kind,
    minorToInput(t.amountMinor, t.currency.decimals),
    t.currency.code,
    t.account.name,
    t.category?.name,
    t.toAccount?.name,
    t.toAmountMinor != null && t.toCurrency ? minorToInput(t.toAmountMinor, t.toCurrency.decimals) : null,
    t.toCurrency?.code,
    t.note,
  ]);
  await shareText(`billfly-entries-${dayKey(new Date())}.csv`, toCsv([header, ...body]), "text/csv", "Export entries");
  return rows.length;
}

export async function exportBackup() {
  const data = {
    app: "ledger",
    version: BACKUP_VERSION,
    exportedAt: Date.now(),
    currencies: await db.select().from(currencies),
    categories: await db.select().from(categories),
    accounts: await db.select().from(accounts),
    recurringRules: await db.select().from(recurringRules),
    transactions: await db.select().from(transactions),
    budgets: await db.select().from(budgets),
    settings: await db.select().from(settings),
  };
  const json = JSON.stringify(data, (_key, value: unknown) => (value instanceof Date ? value.getTime() : value));
  await shareText(`billfly-backup-${dayKey(new Date())}.json`, json, "application/json", "Save backup");
}
