import Anthropic from "@anthropic-ai/sdk";
import { zodOutputFormat } from "@anthropic-ai/sdk/helpers/zod";

import { UserError } from "@/lib/errors";

import { getApiKey } from "./api-key-store";
import { receiptSchema, type ReceiptReading } from "./receipt-schema";
import { toScanError } from "./scan-errors";

// Haiku keeps each scan to a fraction of a cent; a receipt is a short, structured read.
const MODEL = "claude-haiku-5-5";

const SYSTEM_PROMPT = `You read photos of receipts, bills, payment slips and vouchers for a personal expense tracker.
Slips may be in English, Thai, Burmese or Vietnamese, and may be mobile banking transfer slips.

- total: the amount actually paid, after tax, discount and service charge. Ignore subtotals, cash tendered and change.
- currencyCode: work it out from the symbol, wording or country (฿ or บาท is THB, Ks or ကျပ် is MMK, ₫ or đ is VND). When the slip doesn't say, pick the most likely of the user's currencies.
- date: Thai slips often use Buddhist Era years (for example 2569); subtract 543 to get the Gregorian year.
- kind: income only for money the user received, such as an incoming transfer. Everything else is expense.
- categoryName: choose from the user's categories for that kind. Use null when none fits.
- isReceipt: false for anything that is not a receipt, bill, slip or voucher.

Use null for any field you can't read with confidence. A wrong amount is worse than a missing one.`;

export type ReceiptContext = {
  today: string;
  currencyCodes: string[];
  expenseCategories: string[];
  incomeCategories: string[];
};

export async function readReceipt(imageBase64: string, context: ReceiptContext): Promise<ReceiptReading> {
  const apiKey = await getApiKey();
  if (!apiKey) throw new UserError("Add your Anthropic API key in More, Receipt scanning.");

  const client = new Anthropic({ apiKey, maxRetries: 1, timeout: 90_000 });
  let message;
  try {
    message = await client.messages.parse({
      model: MODEL,
      max_tokens: 4000,
      output_config: { effort: "low", format: zodOutputFormat(receiptSchema) },
      system: SYSTEM_PROMPT,
      messages: [
        {
          role: "user",
          content: [
            { type: "image", source: { type: "base64", media_type: "image/jpeg", data: imageBase64 } },
            {
              type: "text",
              text: [
                `Today is ${context.today}.`,
                `My currencies: ${context.currencyCodes.join(", ") || "none yet"}.`,
                `Expense categories: ${context.expenseCategories.join(", ")}.`,
                `Income categories: ${context.incomeCategories.join(", ")}.`,
              ].join("\n"),
            },
          ],
        },
      ],
    });
  } catch (e) {
    if (__DEV__) console.warn("Receipt scan failed", e);
    throw toScanError(e);
  }

  if (message.stop_reason === "refusal") throw new UserError("This photo couldn't be read. Try another photo.");
  const reading = message.parsed_output;
  if (!reading) throw new UserError("Couldn't read the receipt. Try a clearer photo.");
  if (!reading.isReceipt) throw new UserError("This doesn't look like a receipt. Try another photo.");
  return reading;
}
