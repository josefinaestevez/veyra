import { describe, expect, it } from "vitest";
import { practicedWeeks, startOfWeek } from "./practice-rhythm";

// Local times, so the tests hold in any time zone. 2026-12-12 is a Saturday.
const local = (day: number, hour = 12) => new Date(2026, 11, day, hour);
const NOW = local(12, 9);

describe("startOfWeek", () => {
  it("goes back to Monday at midnight", () => {
    expect(startOfWeek(local(12))).toEqual(new Date(2026, 11, 7));
    expect(startOfWeek(local(7, 0))).toEqual(new Date(2026, 11, 7));
  });

  it("puts Sunday at the end of its week, not the start of the next", () => {
    expect(startOfWeek(local(13, 23))).toEqual(new Date(2026, 11, 7));
  });

  it("crosses into the month before", () => {
    expect(startOfWeek(new Date(2026, 11, 2))).toEqual(new Date(2026, 10, 30));
  });
});

describe("practicedWeeks", () => {
  it("is 0 with no practice", () => {
    expect(practicedWeeks([], NOW)).toBe(0);
  });

  it("counts a week once, however much practice it had", () => {
    const times = [local(8), local(9), local(12, 8)].map((date) => date.toISOString());
    expect(practicedWeeks(times, NOW)).toBe(1);
  });

  it("counts this week and the three before it", () => {
    // Weeks starting Dec 7, Nov 30, Nov 23 and Nov 16; Nov 15 is in the fifth week back.
    const times = [local(10), new Date(2026, 11, 1), new Date(2026, 10, 23, 0, 30), new Date(2026, 10, 16)];
    expect(
      practicedWeeks(
        times.map((date) => date.toISOString()),
        NOW
      )
    ).toBe(4);
    expect(practicedWeeks([new Date(2026, 10, 15, 23).toISOString()], NOW)).toBe(0);
  });

  it("counts a missed week as nothing, not as a break", () => {
    const times = [local(10), new Date(2026, 10, 23)].map((date) => date.toISOString());
    expect(practicedWeeks(times, NOW)).toBe(2);
  });

  it("counts a time a little ahead of the browser's clock as this week", () => {
    expect(practicedWeeks([new Date(NOW.getTime() + 60_000).toISOString()], NOW)).toBe(1);
  });

  it("ignores times it can't read", () => {
    expect(practicedWeeks(["not a date", local(9).toISOString()], NOW)).toBe(1);
  });
});
