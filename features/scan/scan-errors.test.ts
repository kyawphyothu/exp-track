import Anthropic from "@anthropic-ai/sdk";
import { describe, expect, it } from "@jest/globals";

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
    const error = toScanError(apiError(400, "invalid_request_error", "Your credit balance is too low to access the API."));
    expect(error.message).toContain("Your credit balance is too low to access the API.");
  });

  it("passes through errors that aren't from the API", () => {
    const original = new Error("boom");
    expect(toScanError(original)).toBe(original);
  });
});

describe("keyFormatProblem", () => {
  it("accepts a normal API key", () => {
    expect(keyFormatProblem("sk-ant-api03-abcdefghijklmnopqrstuvwxyz")).toBeNull();
  });

  it("rejects a Claude subscription token", () => {
    expect(keyFormatProblem("sk-ant-oat01-abcdefghijklmnopqrstuvwxyz")).toMatch(/API key/);
  });

  it("rejects an admin key", () => {
    expect(keyFormatProblem("sk-ant-admin01-abcdefghijklmnopqrstuvwxyz")).toMatch(/admin/);
  });

  it("rejects text that isn't a key", () => {
    expect(keyFormatProblem("hello")).toMatch(/sk-ant-api/);
  });
});
