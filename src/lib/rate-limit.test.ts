import { describe, expect, it } from "vitest";
import { clientIp, createGlobalCap, createRateLimiter } from "./rate-limit";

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

describe("createGlobalCap", () => {
  const windows = [
    { windowMs: 60_000, limit: 2 },
    { windowMs: 600_000, limit: 3 },
  ];

  it("blocks once the shortest window is full and reports seconds to retry", () => {
    const take = createGlobalCap(windows);
    expect(take(0)).toBe(0);
    expect(take(1_000)).toBe(0);
    expect(take(2_000)).toBe(58);
    expect(take(60_000)).toBe(0);
  });

  it("blocks on the longer window and does not record blocked calls", () => {
    const take = createGlobalCap(windows);
    expect(take(0)).toBe(0);
    expect(take(0)).toBe(0);
    expect(take(60_000)).toBe(0);
    // Long window is full: retry when the first call leaves it.
    expect(take(120_000)).toBe(480);
    expect(take(130_000)).toBe(470);
    // Blocked calls did not count, so the window reopens on schedule.
    expect(take(600_000)).toBe(0);
  });

  it("slides, so a burst straddling a minute boundary cannot exceed the limit", () => {
    const take = createGlobalCap([
      { windowMs: 60_000, limit: 8 },
      { windowMs: 24 * 60 * 60_000, limit: 200 },
    ]);
    for (let i = 0; i < 8; i++) expect(take(59_900)).toBe(0);
    for (let i = 0; i < 8; i++) expect(take(60_100)).toBeGreaterThan(0);
    // The first batch leaves the window 60s after it was taken.
    expect(take(119_899)).toBe(1);
    expect(take(119_900)).toBe(0);
  });

  it("prunes expired timestamps even when they are out of order", () => {
    const take = createGlobalCap([{ windowMs: 60_000, limit: 2 }]);
    expect(take(100_000)).toBe(0);
    // Wall clock jumps back: the log is now [100_000, 30_000].
    expect(take(30_000)).toBe(0);
    // At 95_000 only 30_000 has expired; it sits behind a live timestamp.
    expect(take(95_000)).toBe(0);
    expect(take(96_000)).toBe(Math.ceil((95_000 + 60_000 - 96_000) / 1000));
  });

  it("slides the daily window across midnight too", () => {
    const day = 24 * 60 * 60_000;
    const take = createGlobalCap([{ windowMs: day, limit: 200 }]);
    for (let i = 0; i < 200; i++) expect(take(day - 1_000)).toBe(0);
    expect(take(day + 1_000)).toBe(Math.ceil((day - 2_000) / 1000));
    expect(take(2 * day - 1_000)).toBe(0);
  });
});
