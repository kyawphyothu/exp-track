import { z } from "zod";

/** What the model returns for one photo. Every field is nullable so it can say "couldn't read this". */
export const receiptSchema = z.object({
  isReceipt: z.boolean().describe("False if the photo is not a receipt, bill, slip or voucher."),
  kind: z.enum(["expense", "income"]).describe("income only when the slip shows money the user received."),
  total: z
    .string()
    .nullable()
    .describe('Final amount paid, digits and a dot only, no thousands separators, e.g. "1250.50".'),
  currencyCode: z.string().nullable().describe("ISO 4217 code, e.g. THB."),
  date: z.string().nullable().describe("Transaction date as YYYY-MM-DD in the Gregorian calendar."),
  merchant: z.string().nullable().describe("Shop or payee name, short."),
  categoryName: z.string().nullable().describe("Exactly one name from the user's list for this kind, or null."),
});

export type ReceiptReading = z.infer<typeof receiptSchema>;
