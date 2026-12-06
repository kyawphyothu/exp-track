import { clearAllTables } from "./clear-data";
import { db } from "./client";
import { DEFAULT_CATEGORIES, DEFAULT_CURRENCIES } from "./default-data";
import { categories, currencies } from "./schema";

/** Development only: wipes everything and puts back the first-launch currencies and categories. */
export function resetAllData() {
  db.transaction((tx) => {
    clearAllTables(tx);
    tx.insert(currencies).values(DEFAULT_CURRENCIES).run();
    tx.insert(categories).values(DEFAULT_CATEGORIES).run();
  });
}
