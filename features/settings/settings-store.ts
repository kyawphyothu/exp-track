import { eq } from "drizzle-orm";

import { db } from "@/db/client";
import { settings } from "@/db/schema";

export const THEME_PREFERENCES = ["system", "light", "dark"] as const;
export type ThemePreference = (typeof THEME_PREFERENCES)[number];

export async function getSetting(key: string): Promise<string | null> {
  const [row] = await db.select().from(settings).where(eq(settings.key, key));
  return row?.value ?? null;
}

export async function setSetting(key: string, value: string) {
  await db.insert(settings).values({ key, value }).onConflictDoUpdate({ target: settings.key, set: { value } });
}

export async function getThemePreference(): Promise<ThemePreference> {
  const value = await getSetting("theme");
  return THEME_PREFERENCES.find((t) => t === value) ?? "system";
}

export function setThemePreference(value: ThemePreference) {
  return setSetting("theme", value);
}

// Stored as a code, not an id, so it survives a restore that renumbers currencies.
const DEFAULT_CURRENCY_SETTING = "defaultCurrency";
export const FALLBACK_DEFAULT_CURRENCY = "VND";

export async function getDefaultCurrencyCode(): Promise<string> {
  return (await getSetting(DEFAULT_CURRENCY_SETTING)) ?? FALLBACK_DEFAULT_CURRENCY;
}

export function setDefaultCurrencyCode(code: string) {
  return setSetting(DEFAULT_CURRENCY_SETTING, code);
}
