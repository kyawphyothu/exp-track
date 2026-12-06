import { drizzle } from "drizzle-orm/expo-sqlite";
import * as SQLite from "expo-sqlite";

import * as schema from "./schema";

export const DATABASE_NAME = "ledger.db";
const LEGACY_DATABASE_NAME = "exp-track.db";

// The pre-rebuild database recorded migrations this schema no longer has; drop it once.
try {
  SQLite.deleteDatabaseSync(LEGACY_DATABASE_NAME);
} catch {
  // Already gone.
}

export const sqlite = SQLite.openDatabaseSync(DATABASE_NAME, { enableChangeListener: true });
sqlite.execSync("PRAGMA journal_mode = WAL; PRAGMA foreign_keys = ON;");

export const db = drizzle(sqlite, { schema });

export type Database = typeof db;
// Drizzle passes this to transaction callbacks; mutations accept either.
export type DbExecutor = Database | Parameters<Parameters<Database["transaction"]>[0]>[0];
