import { describe, expect, it } from "vitest";
import {
  DEFAULT_RETRY_AFTER_SECONDS,
  GeminiBusyError,
  isQuotaError,
  parseModelJson,
  retryAfterSeconds,
} from "./gemini";

describe("parseModelJson", () => {
  it("parses plain JSON", () => {
    expect(parseModelJson('{"questions":["a"]}')).toEqual({ questions: ["a"] });
  });

  it("strips code fences", () => {
    expect(parseModelJson('```json\n{"a":1}\n```')).toEqual({ a: 1 });
    expect(parseModelJson('```\n{"a":1}\n```')).toEqual({ a: 1 });
  });

  it("removes trailing commas", () => {
    expect(parseModelJson('{"a":[1,2,],"b":{"c":3,},}')).toEqual({ a: [1, 2], b: { c: 3 } });
  });

  it("leaves string values containing comma-bracket sequences intact", () => {
    expect(parseModelJson('{"a":"x, ]","b":["y ,}"]}')).toEqual({ a: "x, ]", b: ["y ,}"] });
  });

  it("throws on non-JSON output", () => {
    expect(() => parseModelJson("Sorry, I can't help with that.")).toThrow(SyntaxError);
  });
});

describe("isQuotaError", () => {
  const body = (status: string, code: number, extra = "") =>
    `{"error":{"code":${code},"message":"quota","status":"${status}"${extra}}}`;

  it("matches 429 / RESOURCE_EXHAUSTED ApiError shapes", () => {
    expect(isQuotaError({ status: 429, message: body("RESOURCE_EXHAUSTED", 429) })).toBe(true);
    expect(isQuotaError({ status: 429, message: "Too Many Requests" })).toBe(true);
    expect(isQuotaError({ code: 429 })).toBe(true);
    expect(isQuotaError({ status: "RESOURCE_EXHAUSTED" })).toBe(true);
    expect(isQuotaError(new Error(`got status: RESOURCE_EXHAUSTED. ${body("RESOURCE_EXHAUSTED", 429)}`))).toBe(true);
  });

  it("matches 402 billing errors", () => {
    expect(isQuotaError({ status: 402, message: "Payment Required" })).toBe(true);
  });

  it("matches the instance-wide budget error", () => {
    expect(isQuotaError(new GeminiBusyError(12))).toBe(true);
  });

  it("does not match other errors", () => {
    expect(isQuotaError({ status: 500, message: body("INTERNAL", 500) })).toBe(false);
    expect(isQuotaError({ status: 400, message: body("INVALID_ARGUMENT", 400) })).toBe(false);
    expect(isQuotaError({ status: 403, message: body("PERMISSION_DENIED", 403) })).toBe(false);
    expect(isQuotaError(new DOMException("This operation was aborted", "AbortError"))).toBe(false);
    expect(isQuotaError(new SyntaxError("bad json"))).toBe(false);
    expect(isQuotaError(null)).toBe(false);
    expect(isQuotaError("429")).toBe(false);
  });
});

describe("retryAfterSeconds", () => {
  it("uses the RetryInfo delay, rounded up", () => {
    const message =
      '{"error":{"code":429,"status":"RESOURCE_EXHAUSTED","details":[{"@type":"type.googleapis.com/google.rpc.RetryInfo","retryDelay":"37.2s"}]}}';
    expect(retryAfterSeconds({ status: 429, message })).toBe(38);
  });

  it("falls back to the default without a delay", () => {
    expect(retryAfterSeconds({ status: 429, message: "Too Many Requests" })).toBe(DEFAULT_RETRY_AFTER_SECONDS);
  });

  it("uses the budget error's own delay", () => {
    expect(retryAfterSeconds(new GeminiBusyError(12))).toBe(12);
  });
});
