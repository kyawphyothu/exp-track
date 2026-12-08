import Anthropic from "@anthropic-ai/sdk";
import { describe, expect, it } from "@jest/globals";

import { apiKeyName } from "./scan-provider";
import { keyFormatProblem, toScanError } from "./scan-errors";

function apiError(status: number, type: string, message: string) {
  return Anthropic.APIError.generate(status, { type: "error", error: { type, message } }, undefined, new Headers());
}

describe("toScanError", () => {
  it("says the account is out of credit on a 402", () => {
    expect(toScanError(apiError(402, "billing_error", "Your credit balance is too low.")).message).toMatch(/credit/);
  });

  it("says the key was rejected on a 401", () => {
    expect(toScanError(apiError(401, "authentication_error", "invalid x-api-key")).message).toMatch(/rejected/);
  });

  it("says the model isn't available on a 404", () => {
    expect(toScanError(apiError(404, "not_found_error", "model: claude-haiku-5-5")).message).toMatch(/access/);
  });

  it("shows the API's own reason on a 400", () => {
    const error = toScanError(
      apiError(400, "invalid_request_error", "Your credit balance is too low to access the API."),
    );
    expect(error.message).toContain("Your credit balance is too low to access the API.");
  });

  it("passes through errors that aren't from the API", () => {
    const original = new Error("boom");
    expect(toScanError(original)).toBe(original);
  });
});

describe("keyFormatProblem", () => {
  it("accepts a normal Anthropic API key", () => {
    expect(keyFormatProblem("claude", "sk-ant-api03-abcdefghijklmnopqrstuvwxyz")).toBeNull();
  });

  it("rejects a Claude subscription token", () => {
    expect(keyFormatProblem("claude", "sk-ant-oat01-abcdefghijklmnopqrstuvwxyz")).toMatch(/API key/);
  });

  it("rejects an Anthropic admin key", () => {
    expect(keyFormatProblem("claude", "sk-ant-admin01-abcdefghijklmnopqrstuvwxyz")).toMatch(/admin/);
  });

  it("rejects text that isn't an Anthropic key", () => {
    expect(keyFormatProblem("claude", "hello")).toMatch(/sk-ant-api/);
  });

  it("accepts a Gemini key", () => {
    expect(keyFormatProblem("gemini", "AIza" + "x".repeat(35))).toBeNull();
  });

  it("rejects an Anthropic key pasted as a Gemini key", () => {
    expect(keyFormatProblem("gemini", "sk-ant-api03-abcdefghijklmnopqrstuvwxyz")).toMatch(/Gemini/);
  });

  it("rejects a Gemini key that is too short or has spaces", () => {
    expect(keyFormatProblem("gemini", "short")).not.toBeNull();
    expect(keyFormatProblem("gemini", "AIza" + "x".repeat(20) + " " + "y".repeat(10))).not.toBeNull();
  });
});

describe("apiKeyName", () => {
  it("keeps the Claude key where earlier versions saved it", () => {
    expect(apiKeyName("claude")).toBe("anthropic-api-key");
  });

  it("stores the Gemini key separately", () => {
    expect(apiKeyName("gemini")).toBe("gemini-api-key");
  });
});
