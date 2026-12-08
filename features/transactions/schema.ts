import { z } from "zod";

import { TRANSACTION_KINDS } from "@/db/schema";

/** Amounts stay as typed text here; the save step parses them per currency. */
export const transactionFormSchema = z
  .object({
    kind: z.enum(TRANSACTION_KINDS),
    amount: z.string().trim().min(1, "Enter an amount"),
    accountId: z.number().int().nullable(),
    categoryId: z.number().int().nullable(),
    toAccountId: z.number().int().nullable(),
    toAmount: z.string().trim(),
    occurredAt: z.date(),
    note: z.string().trim().max(200, "Keep the note under 200 characters"),
  })
  .superRefine((v, ctx) => {
    if (!v.accountId) ctx.addIssue({ code: "custom", path: ["accountId"], message: "Choose an account" });
    if (v.kind === "transfer") {
      if (!v.toAccountId)
        ctx.addIssue({ code: "custom", path: ["toAccountId"], message: "Choose where the money goes" });
      else if (v.toAccountId === v.accountId)
        ctx.addIssue({ code: "custom", path: ["toAccountId"], message: "Pick a different account" });
    } else if (!v.categoryId) {
      ctx.addIssue({ code: "custom", path: ["categoryId"], message: "Choose a category" });
    }
  });

export type TransactionFormValues = z.infer<typeof transactionFormSchema>;
