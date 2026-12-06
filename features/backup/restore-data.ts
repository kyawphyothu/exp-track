import { File } from "expo-file-system";

import { db } from "@/db/client";
import { accounts, budgets, categories, currencies, recurringRules, settings, transactions } from "@/db/schema";
import { UserError } from "@/lib/errors";

import { backupSchema, type Backup } from "./backup-format";

/** Opens the system file picker; returns null if the user backs out. */
export async function pickBackup(): Promise<Backup | null> {
  // The file system's own picker grants read access; a document-picker cache copy is unreadable in Expo Go.
  const picked = await File.pickFileAsync({ mimeTypes: ["application/json", "application/octet-stream", "text/plain"] });
  if (picked.canceled) return null;

  let text: string;
  try {
    text = await picked.result.text();
  } catch (e) {
    if (__DEV__) console.warn("Backup read failed", e);
    throw new UserError("Couldn't open that file. Try picking it again.");
  }
  let raw: unknown;
  try {
    raw = JSON.parse(text);
  } catch {
    throw new UserError("That file isn't a Ledger backup. Pick a .json file saved from this screen.");
  }
  const parsed = backupSchema.safeParse(raw);
  if (!parsed.success) {
    const issue = parsed.error.issues[0];
    const where = issue?.path.length ? ` (at ${issue.path.join(".")})` : "";
    throw new UserError(`This backup can't be read${where}. It may be from another app or a newer version.`);
  }
  return parsed.data;
}

// Keeps each INSERT well under SQLite's bound-variable limit.
function chunks<T>(rows: T[], size = 300): T[][] {
  const out: T[][] = [];
  for (let i = 0; i < rows.length; i += size) out.push(rows.slice(i, i + size));
  return out;
}

/** Replaces everything in one transaction, so a bad file leaves the current data untouched. */
export function restoreBackup(backup: Backup) {
  db.transaction((tx) => {
    tx.delete(transactions).run();
    tx.delete(budgets).run();
    tx.delete(recurringRules).run();
    tx.delete(accounts).run();
    tx.delete(categories).run();
    tx.delete(currencies).run();
    tx.delete(settings).run();

    for (const part of chunks(backup.currencies)) tx.insert(currencies).values(part).run();
    for (const part of chunks(backup.categories)) tx.insert(categories).values(part).run();
    for (const part of chunks(backup.accounts)) tx.insert(accounts).values(part).run();
    for (const part of chunks(backup.recurringRules)) tx.insert(recurringRules).values(part).run();
    for (const part of chunks(backup.transactions)) tx.insert(transactions).values(part).run();
    for (const part of chunks(backup.budgets)) tx.insert(budgets).values(part).run();
    for (const part of chunks(backup.settings)) tx.insert(settings).values(part).run();
  });
}
