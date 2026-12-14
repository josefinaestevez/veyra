import { describe, expect, it } from "vitest";
import { stepOf } from "./useStepHistory";

describe("stepOf", () => {
  it("reads this reading's step from a history entry, next to Next.js's own state", () => {
    expect(stepOf({ __NA: true, readingStep: { id: "a", step: 3 } }, "a")).toBe(3);
  });

  it.each([
    ["no state", null],
    ["Next.js's state only", { __NA: true }],
    ["another reading's entry", { readingStep: { id: "b", step: 2 } }],
    ["a malformed step", { readingStep: { id: "a", step: "2" } }],
    ["a step below 1", { readingStep: { id: "a", step: -1 } }],
  ])("is the opening (0) for %s", (_name, state) => {
    expect(stepOf(state, "a")).toBe(0);
  });
});
