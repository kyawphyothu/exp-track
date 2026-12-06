import type { CategoryKind } from "@/db/schema";
import { minorToInput } from "@/lib/money";

import type { ReceiptReading } from "./receipt-schema";

export type ScanAccount = { id: number; archivedAt: Date | null; currency: { code: string; decimals: number } };
export type ScanCategory = { id: number; name: string; kind: CategoryKind };

export type ScanPrefill = {
  kind: CategoryKind;
  amount?: string;
  accountId?: number;
  categoryId?: number;
  occurredAt: number;
  note?: string;
};

/** Turns the model's reading into New entry form values, leaving out anything it couldn't match. */
export function mapReceipt(
  reading: ReceiptReading,
  accounts: ScanAccount[],
  categories: ScanCategory[],
  now = new Date(),
): ScanPrefill {
  const active = accounts.filter((a) => !a.archivedAt);
  const account = pickAccount(reading.currencyCode, active);

  return {
    kind: reading.kind,
    amount: toAmount(reading.total, account?.currency.decimals),
    accountId: account?.id,
    categoryId: pickCategory(reading.categoryName, reading.kind, categories),
    occurredAt: toDate(reading.date, now).getTime(),
    note: reading.merchant?.trim().slice(0, 200) || undefined,
  };
}

function pickAccount(code: string | null, accounts: ScanAccount[]): ScanAccount | undefined {
  if (code) return accounts.find((a) => a.currency.code === code.toUpperCase());
  // Without a currency, guessing is only safe when every account shares one.
  const codes = new Set(accounts.map((a) => a.currency.code));
  return codes.size === 1 ? accounts[0] : undefined;
}

function pickCategory(name: string | null, kind: CategoryKind, categories: ScanCategory[]): number | undefined {
  if (!name) return undefined;
  const wanted = name.trim().toLowerCase();
  return categories.find((c) => c.kind === kind && c.name.toLowerCase() === wanted)?.id;
}

function toAmount(total: string | null, decimals: number | undefined): string | undefined {
  if (!total) return undefined;
  const value = Number(total.replace(/[^\d.]/g, ""));
  if (!Number.isFinite(value) || value <= 0) return undefined;
  if (decimals === undefined) return String(value);
  return minorToInput(Math.round(value * 10 ** decimals), decimals);
}

function toDate(text: string | null, now: Date): Date {
  const match = text?.match(/^(\d{4})-(\d{2})-(\d{2})$/);
  if (!match) return now;
  const date = new Date(Number(match[1]), Number(match[2]) - 1, Number(match[3]), 12);
  const valid = date.getMonth() === Number(match[2]) - 1 && date.getTime() <= now.getTime();
  return valid ? date : now;
}
