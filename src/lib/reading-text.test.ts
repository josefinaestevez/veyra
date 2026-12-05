import { describe, expect, it } from "vitest";
import { paragraphs } from "./reading-text";

describe("paragraphs", () => {
  it("splits on newlines and drops empty lines", () => {
    expect(paragraphs("First.\n\nSecond.\n")).toEqual(["First.", "Second."]);
  });

  it("drops whitespace-only lines", () => {
    expect(paragraphs("One.\n   \nTwo.")).toEqual(["One.", "Two."]);
  });

  it("returns no paragraphs for missing or empty text, as in older saved readings", () => {
    expect(paragraphs(undefined)).toEqual([]);
    expect(paragraphs(null)).toEqual([]);
    expect(paragraphs("")).toEqual([]);
  });
});
