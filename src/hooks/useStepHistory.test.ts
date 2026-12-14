import { describe, expect, it } from "vitest";
import { staleSteps, stepOf } from "./useStepHistory";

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

describe("staleSteps", () => {
  it("is the step of any reading's entry, to go back past it", () => {
    expect(staleSteps({ __NA: true, readingStep: { id: "old", step: 4 } })).toBe(4);
  });

  it.each([
    ["no state", null],
    ["Next.js's state only", { __NA: true }],
    ["a malformed step", { readingStep: { id: "a", step: 1.5 } }],
  ])("is 0 for %s", (_name, state) => {
    expect(staleSteps(state)).toBe(0);
  });
});
