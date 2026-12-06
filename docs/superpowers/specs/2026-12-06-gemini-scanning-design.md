# Receipt scanning with Gemini: design

## Why

Scanning only works with Claude, which needs prepaid Anthropic API credit (a Claude Pro plan doesn't cover it). The owner wants to scan for free, and Gemini's API has a free tier. OpenAI was considered and dropped because its API has no free credits.

## What

- More, Receipt scanning has a Claude / Gemini switch. Each provider has its own key in secure storage. The choice is the `scanProvider` setting (default `claude`, so existing installs keep working).
- With Gemini picked, scans go to the Gemini Interactions API, model `gemini-3.5-flash-lite` (stable, free tier, image input, structured output). The settings screen notes that Google may use free-tier requests to improve its products.
- Everything after the reply is shared: same zod receipt schema, same system prompt, same mapping to the New entry form.
- Gemini errors get plain messages: bad key, free limit used up, photo blocked, no connection, service down, anything else in Google's own words.

## Approaches

1. **Plain `fetch` to the Interactions API (chosen).** No new dependency. The request is one POST and the reply is plain JSON.
2. Google's `@google/genai` SDK. Rejected: a new dependency (AGENTS.md asks before adding one), and it would need checking against React Native and Metro the way the Anthropic SDK did.
3. OpenAI as a third option. Dropped by the owner: no free API credits.

## Constraints

- Android only, Expo Go SDK 58. No new packages.
- Keys never go into SQLite, backups or exports.
- UI text plain and in sentence case, with no em dashes.

## API facts used (aistudio.google.com/docs, read 2026-12-06)

- `POST https://generativelanguage.googleapis.com/v1beta/interactions`, header `x-goog-api-key`, optional `Api-Revision: 2026-05-20`.
- Body fields: `model`, `store: false`, `system_instruction`, `input` (an array of `{type:"text",text}` and `{type:"image",mime_type,data}` items), `response_format: {type:"text", mime_type:"application/json", schema}`, `generation_config: {thinking_level:"minimal", max_output_tokens}`.
- Reply: `status` (`completed`, `incomplete`, `failed`, and others), and `steps[]` holding a `model_output` step whose `content[]` contains `{type:"text", text}`.
- Errors: `{error:{code,message}}`. The `code` is snake_case (older endpoints used Google-style `status` names). 401 or 403 means a key problem, 429 a rate or quota limit, and codes such as `safety`, `prohibited_content` and `image_safety` mean the generation was blocked.
- Unconfirmed in the docs: how a safety block arrives inside a 200 reply. The parser treats any reply that isn't `completed` with text as unreadable.

## Left to the builder

- File layout inside `features/scan/`, and exact wording of the messages within the tone above.
