import { useMigrations } from "drizzle-orm/expo-sqlite/migrator";
import type { ReactNode } from "react";

import { ErrorState, LoadingState } from "@/components/common";

import migrations from "../drizzle/migrations";
import { db } from "./client";

/** Holds the app until migrations finish, so no screen queries a table that isn't there yet. */
export function DatabaseProvider({ children }: { children: ReactNode }) {
  const { success, error } = useMigrations(db, migrations);
  if (error) {
    return <ErrorState title="Couldn't open your data" error={`${error.message} Restart the app to try again.`} />;
  }
  if (!success) return <LoadingState label="Opening your ledger" />;
  return children;
}
