import * as SecureStore from "expo-secure-store";

// Kept in the Android Keystore, never in SQLite, so backups and CSV exports can't carry it.
const KEY_NAME = "anthropic-api-key";

export function getApiKey(): Promise<string | null> {
  return SecureStore.getItemAsync(KEY_NAME);
}

export function saveApiKey(value: string): Promise<void> {
  return SecureStore.setItemAsync(KEY_NAME, value.trim());
}

export function removeApiKey(): Promise<void> {
  return SecureStore.deleteItemAsync(KEY_NAME);
}

/** "…a1B2" so the screen can confirm which key is saved without showing it. */
export function maskKey(value: string): string {
  return `…${value.slice(-4)}`;
}
