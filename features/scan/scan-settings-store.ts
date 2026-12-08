import * as SecureStore from "expo-secure-store";

import { getSetting, setSetting } from "@/features/settings/settings-store";

import { apiKeyName, isScanProvider, type ScanProvider } from "./scan-provider";

const PROVIDER_SETTING = "scanProvider";

export async function getScanProvider(): Promise<ScanProvider> {
  const value = await getSetting(PROVIDER_SETTING);
  return isScanProvider(value) ? value : "claude";
}

export function setScanProvider(provider: ScanProvider) {
  return setSetting(PROVIDER_SETTING, provider);
}

// Kept in the Android Keystore, never in SQLite, so backups and CSV exports can't carry it.
export function getApiKey(provider: ScanProvider): Promise<string | null> {
  return SecureStore.getItemAsync(apiKeyName(provider));
}

export function saveApiKey(provider: ScanProvider, value: string): Promise<void> {
  return SecureStore.setItemAsync(apiKeyName(provider), value.trim());
}

export function removeApiKey(provider: ScanProvider): Promise<void> {
  return SecureStore.deleteItemAsync(apiKeyName(provider));
}

/** "…a1B2" so the screen can confirm which key is saved without showing it. */
export function maskKey(value: string): string {
  return `…${value.slice(-4)}`;
}
