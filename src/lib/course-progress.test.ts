import { describe, expect, it } from "vitest";
import { allDone, nextLessonId } from "./course-progress";

const COURSE = ["a", "b", "c", "d"];

describe("allDone", () => {
  it("is true only when every lesson is done", () => {
    expect(allDone(["a", "b"], new Set(["a", "b", "c"]))).toBe(true);
    expect(allDone(["a", "b"], new Set(["a"]))).toBe(false);
  });

  it("is false for no lessons", () => {
    expect(allDone([], new Set(["a"]))).toBe(false);
  });
});

describe("nextLessonId", () => {
  it("is the first lesson not done, from the start", () => {
    expect(nextLessonId(COURSE, new Set())).toBe("a");
    expect(nextLessonId(COURSE, new Set(["a", "c"]))).toBe("b");
  });

  it("looks after the current lesson first, then from the start", () => {
    expect(nextLessonId(COURSE, new Set(["b"]), "b")).toBe("c");
    expect(nextLessonId(COURSE, new Set(["b", "c", "d"]), "c")).toBe("a");
  });

  it("never suggests the current lesson", () => {
    expect(nextLessonId(COURSE, new Set(["a", "b", "d"]), "c")).toBeUndefined();
  });

  it("is undefined once everything is done", () => {
    expect(nextLessonId(COURSE, new Set(COURSE))).toBeUndefined();
  });
});
