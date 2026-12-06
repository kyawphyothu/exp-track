import { describe, expect, it } from "@jest/globals";

import type { ReceiptContext } from "./receipt-prompt";
import { buildGeminiRequest, geminiError, parseGeminiReply } from "./read-with-gemini";

const context: ReceiptContext = {
  today: "2026-12-06",
  currencyCodes: ["MMK", "THB"],
  expenseCategories: ["Food"],
  incomeCategories: ["Salary"],
};

const reading = {
  isReceipt: true,
  kind: "expense",
  total: "23100",
  currencyCode: "MMK",
  date: "2026-12-05",
  merchant: "City Mart",
  categoryName: "Food",
};

function reply(text: string, status = "completed") {
  return {
    id: "int_1",
    status,
    steps: [
      { type: "user_input", status: "done", content: [{ type: "text", text: "..." }] },
      { type: "model_output", status: "done", content: [{ type: "text", text }] },
    ],
  };
}

describe("buildGeminiRequest", () => {
  const body = buildGeminiRequest("BASE64", context) as {
    model: string;
    store: boolean;
    input: { type: string; mime_type?: string; data?: string; text?: string }[];
    response_format: { mime_type: string; schema: { $schema?: string; properties: { total: { type: unknown } } } };
    generation_config: { thinking_level: string };
  };

  it("asks the free-tier Flash-Lite model and keeps nothing on Google's side", () => {
    expect(body.model).toBe("gemini-3.5-flash-lite");
    expect(body.store).toBe(false);
    expect(body.generation_config.thinking_level).toBe("minimal");
  });

  it("sends the photo before the instructions", () => {
    expect(body.input[0]).toEqual({ type: "image", mime_type: "image/jpeg", data: "BASE64" });
    expect(body.input[1].text).toContain("MMK, THB");
  });

  it("sends the receipt schema as JSON Schema without the $schema tag", () => {
    expect(body.response_format.mime_type).toBe("application/json");
    expect(body.response_format.schema.$schema).toBeUndefined();
    expect(body.response_format.schema.properties.total.type).toEqual(["string", "null"]);
  });
});

describe("parseGeminiReply", () => {
  it("reads the model's JSON answer", () => {
    expect(parseGeminiReply(reply(JSON.stringify(reading)))).toEqual(reading);
  });

  it("treats an unfinished reply as unreadable", () => {
    expect(() => parseGeminiReply(reply(JSON.stringify(reading), "incomplete"))).toThrow(/couldn't read/i);
  });

  it("treats text that isn't JSON as unreadable", () => {
    expect(() => parseGeminiReply(reply("Sorry, I can't help with that."))).toThrow(/couldn't read/i);
  });

  it("treats JSON that doesn't match the schema as unreadable", () => {
    expect(() => parseGeminiReply(reply(JSON.stringify({ total: "5" })))).toThrow(/couldn't read/i);
  });

  it("treats a reply with no model output as unreadable", () => {
    expect(() => parseGeminiReply({ status: "completed", steps: [] })).toThrow(/couldn't read/i);
  });
});

describe("geminiError", () => {
  it("says the key was rejected on a 401", () => {
    expect(geminiError(401, { error: { code: "authentication", message: "bad" } }).message).toMatch(/rejected/);
  });

  it("says the key was rejected on Google's classic bad-key 400", () => {
    const body = {
      error: { code: 400, message: "API key not valid. Please pass a valid API key.", status: "INVALID_ARGUMENT" },
    };
    expect(geminiError(400, body).message).toMatch(/rejected/);
  });

  it("reads the error inside the array Google wraps some replies in", () => {
    const body = [
      { error: { code: 400, message: "API key not valid. Please pass a valid API key.", status: "INVALID_ARGUMENT" } },
    ];
    expect(geminiError(400, body).message).toMatch(/rejected/);
  });

  it("explains the free limit on a 429", () => {
    expect(geminiError(429, { error: { code: "quota_exceeded", message: "quota" } }).message).toMatch(/limit/);
  });

  it("says a blocked photo couldn't be read", () => {
    expect(geminiError(400, { error: { code: "safety", message: "blocked" } }).message).toMatch(/couldn't be read/);
  });

  it("says the service is busy on a 503", () => {
    expect(geminiError(503, { error: { code: "service_unavailable", message: "x" } }).message).toMatch(/busy/);
  });

  it("shows Google's own reason for anything else", () => {
    const message = "User location is not supported for the API use.";
    expect(geminiError(400, { error: { code: "failed_precondition", message } }).message).toContain(message);
  });

  it("copes with a body that isn't JSON", () => {
    expect(geminiError(400, "<html>").message).toMatch(/error 400/);
  });
});
