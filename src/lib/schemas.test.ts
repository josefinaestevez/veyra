import { describe, expect, it } from "vitest";
import {
  MAX_INPUT_LENGTH,
  MAX_LIST_LENGTH,
  READING_TEXT_LIMITS,
  truncateText,
  feedbackRequestSchema,
  readingRequestSchema,
  readingResponseSchema,
  saveReadingRequestSchema,
} from "./schemas";

const SPREAD = ["the-fool", "the-magician", "the-high-priestess"];

describe("readingRequestSchema", () => {
  it("accepts card ids and rebuilds the spread", () => {
    const result = readingRequestSchema.parse({
      cardIds: SPREAD,
      language: "es",
      intention: "  What am I avoiding?  ",
    });

    expect(result.cardIds.map(({ card, position }) => [card.name, position])).toEqual([
      ["The Fool", "past"],
      ["The Magician", "present"],
      ["The High Priestess", "future"],
    ]);
    expect(result.language).toBe("es");
    expect(result.intention).toBe("What am I avoiding?");
  });

  it("normalises missing or blank intention to null and unknown language to en", () => {
    const result = readingRequestSchema.parse({ cardIds: SPREAD, language: "fr", intention: "   " });

    expect(result.intention).toBeNull();
    expect(result.language).toBe("en");
  });

  it.each([
    ["unknown card id", { cardIds: ["the-fool", "the-magician", "not-a-card"] }],
    ["duplicate ids", { cardIds: ["the-fool", "the-fool", "the-magician"] }],
    ["no cards", { cardIds: [] }],
    ["one card", { cardIds: ["the-fool"] }],
    ["two cards", { cardIds: ["the-fool", "the-magician"] }],
    ["too many cards", { cardIds: ["the-fool", "the-magician", "the-empress", "the-emperor"] }],
    ["client-supplied card objects", { cards: [{ card: { name: "x", keywords: [] }, position: "past" }] }],
    ["overlong intention", { cardIds: SPREAD, intention: "a".repeat(MAX_INPUT_LENGTH + 1) }],
  ])("rejects %s", (_, body) => {
    expect(readingRequestSchema.safeParse(body).success).toBe(false);
  });
});

describe("feedbackRequestSchema", () => {
  const base = { type: "bug", message: "It broke" };

  it.each(["me@localhost", "josé@example.com", "a&b@example.com"])("accepts %s", (email) => {
    expect(feedbackRequestSchema.parse({ ...base, email }).email).toBe(email);
  });

  it("strips CR/LF and treats blank email as missing", () => {
    expect(feedbackRequestSchema.parse({ ...base, email: "a@b.c\r\nBcc: x@y.z" }).email).toBe("a@b.c Bcc: x@y.z");
    expect(feedbackRequestSchema.parse({ ...base, email: "   " }).email).toBeUndefined();
    expect(feedbackRequestSchema.parse(base).email).toBeUndefined();
  });

  it("rejects overlong email", () => {
    expect(feedbackRequestSchema.safeParse({ ...base, email: "a".repeat(255) }).success).toBe(false);
  });
});

describe("readingResponseSchema", () => {
  const interpretation = { short: "s", long: "l" };
  const reading = {
    title: "t",
    summary: "s",
    position_labels: ["a", "b", "c"],
    interpretations: [interpretation, interpretation, interpretation],
    reflection_questions: ["q"],
    actions: ["a"],
    closing: "c",
  };

  it("defaults missing lists to empty", () => {
    const rest: Partial<typeof reading> = { ...reading };
    delete rest.position_labels;
    delete rest.reflection_questions;
    delete rest.actions;
    const result = readingResponseSchema.parse(rest);

    expect(result.position_labels).toEqual(["past", "present", "future"]);
    expect(result.reflection_questions).toEqual([]);
    expect(result.actions).toEqual([]);
  });

  it("slices extra interpretations and labels to the spread", () => {
    const extra = { short: "extra", long: "extra" };
    const result = readingResponseSchema.parse({
      ...reading,
      position_labels: ["a", "b", "c", "d"],
      interpretations: [...reading.interpretations, extra],
    });

    expect(result.interpretations).toEqual([interpretation, interpretation, interpretation]);
    expect(result.position_labels).toEqual(["a", "b", "c"]);
  });

  it("fills missing or blank position labels from the spread positions", () => {
    const result = readingResponseSchema.parse({ ...reading, position_labels: ["a", ""] });

    expect(result.position_labels).toEqual(["a", "present", "future"]);
  });

  it("rejects fewer interpretations than cards", () => {
    expect(readingResponseSchema.safeParse({ ...reading, interpretations: [interpretation] }).success).toBe(false);
  });

  it("truncates overlong text and lists instead of rejecting", () => {
    const result = readingResponseSchema.parse({
      ...reading,
      summary: "x".repeat(5000),
      actions: Array.from({ length: 12 }, (_, i) => `a${i}`),
    });

    expect(result.summary).toHaveLength(READING_TEXT_LIMITS.summary);
    expect(result.actions).toHaveLength(MAX_LIST_LENGTH);
  });

  it("never cuts a character in half, and replaces lone surrogates", () => {
    const emoji = "🌙"; // two UTF-16 code units
    expect(truncateText("x".repeat(199) + emoji, 200)).toBe("x".repeat(199));
    expect(truncateText("ab" + emoji, 4)).toBe("ab" + emoji);
    expect(truncateText("a\uD83Db\uDC00c", 10)).toBe("abc");
  });

  it("drops characters the database rejects or would store large", () => {
    expect(truncateText("a\u0000b\u0001c\u007F", 10)).toBe("abc");
    expect(truncateText("line\nnext\ttab\r", 20)).toBe("line\nnext\ttab\r");
    expect(saveReadingRequestSchema.parse({ cardIds: SPREAD, intention: "a\u0000b", reading }).intention).toBe("ab");
    expect(
      saveReadingRequestSchema.parse({ cardIds: SPREAD, intention: "\u0007 \u0007", reading }).intention
    ).toBeNull();
    expect(saveReadingRequestSchema.parse({ cardIds: SPREAD, intention: "hi \u0000", reading }).intention).toBe("hi");
    expect(truncateText("🌙ok", 10)).toBe("🌙ok");
  });

  it("keeps the largest reading under the database's 64 KB limit (#142)", () => {
    // 3 bytes per code unit is the most once control characters are dropped
    // (4 bytes for 2 units; '"' and '\\' escape to 2). Measured like the
    // database, which adds a space after each ':' and ','.
    const full = (max: number) => "€".repeat(max);
    const list = (max: number) => Array.from({ length: MAX_LIST_LENGTH }, () => full(max));
    const l = READING_TEXT_LIMITS;
    const largest = saveReadingRequestSchema.parse({
      cardIds: SPREAD,
      intention: null,
      reading: {
        title: full(l.title),
        summary: full(l.summary),
        position_labels: list(l.label),
        interpretations: Array.from({ length: 3 }, () => ({ short: full(l.short), long: full(l.long) })),
        reflection_questions: list(l.item),
        actions: list(l.item),
        closing: full(l.closing),
      },
    }).reading;
    const asJsonb = JSON.stringify(largest).replace(/[:,]/g, "$& ");
    expect(new TextEncoder().encode(asJsonb).length).toBeLessThan(64 * 1024);
  });

  it("saves full spreads only, with an interpretation for each card", () => {
    const result = saveReadingRequestSchema.parse({ cardIds: SPREAD, intention: null, reading });
    expect(result.reading.interpretations).toHaveLength(3);

    const missing = { cardIds: SPREAD, reading: { ...reading, interpretations: [interpretation] } };
    expect(saveReadingRequestSchema.safeParse(missing).success).toBe(false);
    expect(saveReadingRequestSchema.safeParse({ cardIds: ["the-fool"], intention: null, reading }).success).toBe(false);
  });
});
