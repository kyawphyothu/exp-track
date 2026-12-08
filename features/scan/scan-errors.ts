import Anthropic from "@anthropic-ai/sdk";

import { UserError } from "@/lib/errors";

import type { ScanProvider } from "./scan-provider";

/** Turns an Anthropic SDK failure into a message that says what the user can do about it. */
export function toScanError(e: unknown): Error {
  if (e instanceof Anthropic.APIConnectionError) {
    return new UserError("Couldn't reach the scanning service. Check your internet and try again.");
  }
  if (!(e instanceof Anthropic.APIError)) return e instanceof Error ? e : new Error(String(e));

  if (e instanceof Anthropic.AuthenticationError) {
    return new UserError("That API key was rejected. Check it in More, Receipt scanning.");
  }
  if (e instanceof Anthropic.PaymentRequiredError) {
    return new UserError(
      "Your Anthropic account has no credit left. Add credit at console.anthropic.com under Billing.",
    );
  }
  if (e instanceof Anthropic.PermissionDeniedError) {
    return new UserError(
      "This API key isn't allowed to make this request. Check its workspace at console.anthropic.com.",
    );
  }
  if (e instanceof Anthropic.NotFoundError) {
    return new UserError("Your Anthropic account doesn't have access to the scanning model yet.");
  }
  if (e instanceof Anthropic.RateLimitError) {
    return new UserError("Too many scans in a short time. Wait a minute and try again.");
  }
  if (e.status !== undefined && e.status >= 500) {
    return new UserError("The scanning service is busy or down. Try again in a moment.");
  }
  // Anything else, including a 400, is clearest in the API's own words (a low balance has come back as a 400).
  const reason = e.apiMessage ?? `error ${e.status ?? "unknown"}`;
  return new UserError(`The scanning service turned this down: ${reason}`);
}

/** Why a pasted value can't be a usable key for this provider, or null when it looks right. */
export function keyFormatProblem(provider: ScanProvider, value: string): string | null {
  return provider === "claude" ? anthropicKeyProblem(value) : geminiKeyProblem(value);
}

function anthropicKeyProblem(value: string): string | null {
  if (value.startsWith("sk-ant-oat")) {
    return "That's a Claude subscription token, not an API key. Create an API key at console.anthropic.com.";
  }
  if (value.startsWith("sk-ant-admin")) {
    return "That's an admin key, which can't read photos. Create a regular API key at console.anthropic.com.";
  }
  if (!value.startsWith("sk-ant-api") || value.length < 20) {
    return 'That doesn\'t look like an Anthropic API key. They start with "sk-ant-api".';
  }
  return null;
}

function geminiKeyProblem(value: string): string | null {
  if (value.startsWith("sk-")) return "That looks like an Anthropic or OpenAI key, not a Gemini key.";
  if (value.length < 30 || /\s/.test(value)) {
    return "That doesn't look like a Gemini API key. Copy the whole key from aistudio.google.com.";
  }
  return null;
}
