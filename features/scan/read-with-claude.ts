import Anthropic from "@anthropic-ai/sdk";
import { zodOutputFormat } from "@anthropic-ai/sdk/helpers/zod";

import { UserError } from "@/lib/errors";

import { contextText, SYSTEM_PROMPT, type ReceiptContext } from "./receipt-prompt";
import { receiptSchema, type ReceiptReading } from "./receipt-schema";
import { toScanError } from "./scan-errors";

// Haiku keeps each scan to a fraction of a cent; a receipt is a short, structured read.
const MODEL = "claude-haiku-5-5";

export async function readWithClaude(
  apiKey: string,
  imageBase64: string,
  context: ReceiptContext,
): Promise<ReceiptReading> {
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
            { type: "text", text: contextText(context) },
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
  return reading;
}
