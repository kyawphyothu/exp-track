import { UserError } from "@/lib/errors";

import type { ReceiptContext } from "./receipt-prompt";
import type { ReceiptReading } from "./receipt-schema";
import { readWithClaude } from "./read-with-claude";
import { readWithGemini } from "./read-with-gemini";
import { PROVIDERS } from "./scan-provider";
import { getApiKey, getScanProvider } from "./scan-settings-store";

/** Sends the photo to whichever provider the user picked in scan settings. */
export async function readReceipt(imageBase64: string, context: ReceiptContext): Promise<ReceiptReading> {
  const provider = await getScanProvider();
  const apiKey = await getApiKey(provider);
  if (!apiKey) throw new UserError(`Add your ${PROVIDERS[provider].keyLabel} in More, Receipt scanning.`);

  const reading =
    provider === "gemini"
      ? await readWithGemini(apiKey, imageBase64, context)
      : await readWithClaude(apiKey, imageBase64, context);
  if (!reading.isReceipt) throw new UserError("This doesn't look like a receipt. Try another photo.");
  return reading;
}
