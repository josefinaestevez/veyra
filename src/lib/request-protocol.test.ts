import { describe, expect, it } from "vitest";
import { requestProtocol } from "./request-protocol";

describe("requestProtocol", () => {
  it("reads X-Forwarded-Proto", () => {
    expect(requestProtocol(new Headers({ "x-forwarded-proto": "https" }), "http:")).toBe("https:");
  });

  it("takes the first value, trimmed and lowercased", () => {
    expect(requestProtocol(new Headers({ "x-forwarded-proto": " HTTPS , http" }), "http:")).toBe("https:");
  });

  it("falls back without the header or with an empty one", () => {
    expect(requestProtocol(new Headers(), "http:")).toBe("http:");
    expect(requestProtocol(new Headers({ "x-forwarded-proto": " " }), "https:")).toBe("https:");
  });
});
