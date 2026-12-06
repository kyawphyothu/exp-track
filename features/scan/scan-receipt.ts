import { listAccounts } from "@/features/accounts/queries";
import { listCategories } from "@/features/categories/queries";
import { dayKey } from "@/lib/dates";

import { mapReceipt, type ScanPrefill } from "./map-receipt";
import type { PickedPhoto } from "./pick-photo";
import { prepareImage } from "./prepare-image";
import { readReceipt } from "./read-receipt";

/** Photo in, New entry values out. Throws UserError for anything the user can fix. */
export async function scanReceipt(photo: PickedPhoto): Promise<ScanPrefill> {
  const [base64, accounts, categories] = await Promise.all([prepareImage(photo), listAccounts(), listCategories()]);
  const reading = await readReceipt(base64, {
    today: dayKey(new Date()),
    currencyCodes: [...new Set(accounts.filter((a) => !a.archivedAt).map((a) => a.currency.code))],
    expenseCategories: categories.filter((c) => c.kind === "expense").map((c) => c.name),
    incomeCategories: categories.filter((c) => c.kind === "income").map((c) => c.name),
  });
  return mapReceipt(reading, accounts, categories);
}
