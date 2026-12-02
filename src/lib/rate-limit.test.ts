import { describe, expect, it } from "vitest";
import { clientIp, createRateLimiter } from "./rate-limit";

describe("createRateLimiter", () => {
  it("allows up to the limit within the window, then reports seconds to retry", () => {
    const check = createRateLimiter({ windowMs: 60_000 });

    expect(check("a", 2, 0)).toBe(0);
    expect(check("a", 2, 1_000)).toBe(0);
    expect(check("a", 2, 2_000)).toBe(58);
    expect(check("b", 2, 2_000)).toBe(0);
  });

  it("slides the window as old hits expire", () => {
    const check = createRateLimiter({ windowMs: 60_000 });

    check("a", 1, 0);
    expect(check("a", 1, 59_999)).toBe(1);
    expect(check("a", 1, 60_000)).toBe(0);
  });

  it("evicts the oldest key when at capacity", () => {
    const check = createRateLimiter({ windowMs: 60_000, maxKeys: 2 });

    check("a", 1, 0);
    check("b", 1, 0);
    check("c", 1, 0);

    expect(check("b", 1, 0)).toBeGreaterThan(0);
    expect(check("a", 1, 0)).toBe(0);
  });
});

describe("clientIp", () => {
  const request = (headers: Record<string, string>) => new Request("http://localhost", { headers });

  it("prefers x-real-ip", () => {
    expect(clientIp(request({ "x-real-ip": "1.1.1.1", "x-forwarded-for": "2.2.2.2" }))).toBe("1.1.1.1");
  });

  it("falls back to the first x-forwarded-for entry", () => {
    expect(clientIp(request({ "x-forwarded-for": "2.2.2.2, 3.3.3.3" }))).toBe("2.2.2.2");
  });

  it("returns null without either header", () => {
    expect(clientIp(request({}))).toBeNull();
  });
});
