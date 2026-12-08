import { z } from "zod";

import { UserError } from "@/lib/errors";

import { contextText, SYSTEM_PROMPT, type ReceiptContext } from "./receipt-prompt";
import { receiptSchema, type ReceiptReading } from "./receipt-schema";

const ENDPOINT = "https://generativelanguage.googleapis.com/v1beta/interactions";
// Stable, on the free tier, reads images and supports structured output.
const MODEL = "gemini-3.5-flash-lite";
const TIMEOUT_MS = 90_000;

const BLOCKED_CODES = new Set([
  "safety",
  "image_safety",
  "prohibited_content",
  "recitation",
  "spii",
  "blocklist",
  "content_blocked",
  "language",
]);

const UNREADABLE = "Couldn't read the receipt. Try a clearer photo.";

export async function readWithGemini(
  apiKey: string,
  imageBase64: string,
  context: ReceiptContext,
): Promise<ReceiptReading> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), TIMEOUT_MS);
  let response: Response;
  try {
    response = await fetch(ENDPOINT, {
      method: "POST",
      headers: { "content-type": "application/json", "x-goog-api-key": apiKey, "api-revision": "2026-05-20" },
      body: JSON.stringify(buildGeminiRequest(imageBase64, context)),
      signal: controller.signal,
    });
  } catch (e) {
    if (__DEV__) console.warn("Gemini scan failed", e);
    throw new UserError("Couldn't reach the scanning service. Check your internet and try again.");
  } finally {
    clearTimeout(timer);
  }

  const body: unknown = await response.json().catch(() => null);
  if (!response.ok) {
    if (__DEV__) console.warn("Gemini scan failed", response.status, body);
    throw geminiError(response.status, body);
  }
  return parseGeminiReply(body);
}

export function buildGeminiRequest(imageBase64: string, context: ReceiptContext): object {
  const { $schema: _ignored, ...schema } = z.toJSONSchema(receiptSchema);
  return {
    model: MODEL,
    store: false,
    system_instruction: SYSTEM_PROMPT,
    input: [
      { type: "image", mime_type: "image/jpeg", data: imageBase64 },
      { type: "text", text: contextText(context) },
    ],
    response_format: { type: "text", mime_type: "application/json", schema },
    generation_config: { thinking_level: "minimal", max_output_tokens: 2000 },
  };
}

const replySchema = z.object({
  status: z.string(),
  steps: z
    .array(
      z.object({
        type: z.string(),
        content: z.array(z.object({ type: z.string(), text: z.string().optional() })).optional(),
      }),
    )
    .default([]),
});

/** Pulls the receipt JSON out of an Interactions API reply. Anything unexpected reads as "couldn't read". */
export function parseGeminiReply(json: unknown): ReceiptReading {
  const reply = replySchema.safeParse(json);
  if (!reply.success || reply.data.status !== "completed") throw new UserError(UNREADABLE);

  const output = reply.data.steps.findLast((step) => step.type === "model_output");
  const text = output?.content
    ?.filter((part) => part.type === "text")
    .map((part) => part.text ?? "")
    .join("");
  if (!text) throw new UserError(UNREADABLE);

  let parsed: unknown;
  try {
    parsed = JSON.parse(text);
  } catch {
    throw new UserError(UNREADABLE);
  }
  const reading = receiptSchema.safeParse(parsed);
  if (!reading.success) throw new UserError(UNREADABLE);
  return reading.data;
}

const errorSchema = z.object({
  error: z.object({ code: z.union([z.string(), z.number()]).optional(), message: z.string().optional() }),
});

/** Plain message for a failed Gemini call. Handles both the newer snake_case codes and Google's older error shape. */
export function geminiError(status: number, body: unknown): UserError {
  // The v1beta endpoint has been seen to wrap the error object in a one-item array.
  const parsed = errorSchema.safeParse(Array.isArray(body) ? body[0] : body);
  const code = parsed.success ? String(parsed.data.error.code ?? "") : "";
  const message = parsed.success ? (parsed.data.error.message ?? "") : "";

  if (status === 401 || /api key not valid/i.test(message)) {
    return new UserError("That Gemini API key was rejected. Check it in More, Receipt scanning.");
  }
  if (BLOCKED_CODES.has(code)) return new UserError("This photo couldn't be read. Try another photo.");
  if (status === 429) {
    return new UserError(
      "Gemini's free limit is used up for now. Try again later, or switch to Claude in More, Receipt scanning.",
    );
  }
  if (status === 403) return new UserError(`Google turned this key down: ${message || "permission denied"}`);
  if (status === 404) return new UserError("This Gemini key doesn't have access to the scanning model.");
  if (status >= 500) return new UserError("The scanning service is busy or down. Try again in a moment.");
  return new UserError(`Gemini turned this down: ${message || `error ${status}`}`);
}
