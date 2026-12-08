import { z } from "zod";

import { ACCOUNT_TYPES } from "@/db/schema";

export const accountFormSchema = z.object({
  name: z.string().trim().min(1, "Give the account a name").max(40, "Keep it under 40 characters"),
  type: z.enum(ACCOUNT_TYPES),
  currencyId: z.number({ error: "Choose a currency" }).int().positive("Choose a currency"),
  /** Raw text; parsed against the chosen currency's decimals on submit. */
  openingBalance: z.string(),
  /** Credit cards and loans start below zero. */
  openingOwed: z.boolean(),
  note: z.string().trim().max(200, "Keep the note under 200 characters"),
});

export type AccountFormValues = z.infer<typeof accountFormSchema>;
