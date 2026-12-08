# Gemini receipt scanning Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Let receipt scanning use Gemini (free tier) as well as Claude, with the choice made in scan settings.

**Architecture:** A `scanProvider` setting picks the reader. `read-receipt.ts` dispatches to `read-with-claude.ts` (Anthropic SDK, unchanged behavior) or `read-with-gemini.ts` (`fetch` to the Interactions API). Both share `receipt-prompt.ts` and `receipt-schema.ts`. Pure request, reply and error helpers in the Gemini file are unit tested.

**Tech Stack:** Expo SDK 58, TypeScript, zod 4 (`z.toJSONSchema`), Jest (jest-expo).

**Spec:** `docs/superpowers/specs/2026-12-06-gemini-scanning-design.md`

## Global Constraints

- No new dependencies.
- Claude's secure-store key name stays `anthropic-api-key`, so keys already saved keep working. Gemini's is `gemini-api-key`.
- Setting key `scanProvider`, values `claude | gemini`, default `claude`.
- Gemini model `gemini-3.5-flash-lite`, `thinking_level: "minimal"`, `store: false`.
- UI text plain, in sentence case, with no em dashes. Comments only explain why, one line each.

## Review Focus

- A Gemini error body with a numeric `code` and a Google-style `status` (older shape) must still map to the right message. Test it in Task 2.
- HTTP 400 with "API key not valid" (Google's classic bad-key reply) must say the key was rejected. Test it in Task 2.
- A `completed` reply whose text isn't JSON, or is JSON that fails the schema, must say the receipt couldn't be read and must not crash. Test it in Task 2.
- When the chosen provider has no saved key, the scan screen must point to settings even if the other provider has one. Check this by hand in Task 4.
- A key from one provider must not count as the other's: each provider has its own store entry. Tested in Task 1.

---

### Task 1: Provider setting and per-provider keys

**Files:**

- Create: `features/scan/scan-provider.ts`
- Modify: `features/scan/api-key-store.ts`, `features/scan/scan-errors.ts` (key checks), `features/scan/scan-errors.test.ts`

**Interfaces:**

- Produces:
  - `SCAN_PROVIDERS = ["claude","gemini"] as const`, `type ScanProvider`.
  - `PROVIDERS: Record<ScanProvider, {name, company, keyLabel, placeholder, keyHint}>`.
  - `getScanProvider(): Promise<ScanProvider>`, `setScanProvider(p)`.
  - `getApiKey(p)`, `saveApiKey(p, value)`, `removeApiKey(p)`, `apiKeyName(p)`.
  - `keyFormatProblem(p, value): string | null`.

- [ ] Test `keyFormatProblem("gemini", "AIza" + 35 chars)` returns null; `keyFormatProblem("gemini", "sk-ant-api03-…")` mentions Gemini; `keyFormatProblem("gemini", "short")` returns a message. Existing Claude cases pass `"claude"`.
- [ ] Test `apiKeyName("claude") === "anthropic-api-key"` and `apiKeyName("gemini") === "gemini-api-key"`.
- [ ] Implement. Gemini check: no whitespace, at least 30 characters, and must not start with `sk-`.
- [ ] Run `npx jest features/scan`. Expected: PASS.

### Task 2: Gemini reader

**Files:**

- Create: `features/scan/receipt-prompt.ts` (`SYSTEM_PROMPT`, `ReceiptContext`, `contextText(context)`, moved out of `read-receipt.ts`), `features/scan/read-with-gemini.ts`, `features/scan/read-with-gemini.test.ts`, `features/scan/read-with-claude.ts` (the current SDK call plus Claude error mapping)
- Modify: `features/scan/read-receipt.ts` (dispatcher), `features/scan/scan-errors.ts` (Claude mapping becomes `claudeError`)

**Interfaces:**

- Consumes: Task 1's `getScanProvider` and `getApiKey`.
- Produces:
  - `readReceipt(base64, context): Promise<ReceiptReading>`, same signature as today.
  - `buildGeminiRequest(base64, context): object`.
  - `parseGeminiReply(json: unknown): ReceiptReading`, which throws a `UserError`.
  - `geminiError(status: number, body: unknown): UserError`.

- [ ] Tests for `buildGeminiRequest`: `model === "gemini-3.5-flash-lite"`, `store === false`, image item first with `mime_type: "image/jpeg"`, `response_format.schema` has no `$schema` and gives `total` the type `["string","null"]`.
- [ ] Tests for `parseGeminiReply`:
  - A completed reply with a `model_output` text step returns the reading.
  - `status: "incomplete"` throws `/couldn't read/i`.
  - Text that isn't JSON throws `/couldn't read/i`.
  - JSON missing `isReceipt` throws `/couldn't read/i`.
- [ ] Tests for `geminiError`:
  - 401 → `/rejected/`.
  - 400 `{error:{code:400,message:"API key not valid…",status:"INVALID_ARGUMENT"}}` → `/rejected/`.
  - 429 → `/limit/`.
  - 400 `{error:{code:"safety"}}` → `/couldn't be read/`.
  - 503 → `/busy/`.
  - Any other 400 → contains Google's message.
- [ ] Implement. `readWithGemini` uses `fetch` with an `AbortController` timeout of 90 s, and maps a network failure to the no-connection message.
- [ ] Run `npx jest features/scan` and `npx tsc --noEmit`. Expected: PASS.

### Task 3: Scan settings switch

**Files:** Modify `features/scan/components/scan-settings-screen.tsx`

- [ ] Add a `SegmentedControl` "Read photos with" at the top (Claude, Gemini) that saves `scanProvider` straight away. The saved key, add key and hint sections follow the selected provider, using `PROVIDERS[p]`.
- [ ] With Gemini selected, show a caption: "Gemini's free tier is free to use, but Google may use the photos you send to improve its products. Get a key at aistudio.google.com."
- [ ] Check on a device in light and dark mode.

### Task 4: Scan screen, copy and docs

**Files:** Modify `features/scan/components/scan-screen.tsx`, `app/(tabs)/more.tsx` (About text), `README.md`, `docs/ARCHITECTURE.md`, `docs/PROJECT_MAP.md`

- [ ] On the scan screen, check readiness with the selected provider's key. The empty state and privacy line name that provider's company.
- [ ] Change the About text to "…sent to Anthropic or Google to be read…". Update the README setup and data sections, the scanning section in ARCHITECTURE and the scan row in PROJECT_MAP.
- [ ] Run `npx tsc --noEmit`, `npx expo lint` and `npx jest`. Expected: all clean.
