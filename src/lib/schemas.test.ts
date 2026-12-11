import { describe, expect, it } from "vitest";
import {
  LONG_LIMIT_MANY_CARDS,
  MAX_INPUT_LENGTH,
  MAX_LIST_LENGTH,
  READING_TEXT_LIMITS,
  truncateAtSentence,
  truncateText,
  feedbackRequestSchema,
  readingRequestSchema,
  readingResponseSchema,
  saveReadingRequestSchema,
} from "./schemas";
import { spreadFromIds } from "./cards";

const SPREAD = ["the-fool", "the-magician", "the-high-priestess"];

/** The response schema for a spread of these card ids. */
function readingResponseFor(ids: string[]) {
  return readingResponseSchema(spreadFromIds(ids)!);
}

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

  it("treats a request without a reading type as a reflection", () => {
    expect(readingRequestSchema.parse({ cardIds: SPREAD, language: "en" }).readingType).toBe("reflection");
  });

  it("accepts a daily card: one card from the full deck, at today's position", () => {
    const result = readingRequestSchema.parse({ readingType: "daily", cardIds: ["queen-of-cups"], language: "en" });

    expect(result.cardIds.map(({ card, position }) => [card.name, position])).toEqual([["Queen of Cups", "today"]]);
  });

  it("accepts Minor Arcana in a reflection", () => {
    const cardIds = ["ace-of-wands", "the-tower", "ten-of-pentacles"];
    expect(readingRequestSchema.safeParse({ readingType: "reflection", cardIds, language: "en" }).success).toBe(true);
  });

  it.each([
    [
      "a big picture with a Minor Arcana card",
      { readingType: "big-picture", cardIds: ["the-fool", "ace-of-cups", "the-tower"] },
    ],
    ["a daily card with three cards", { readingType: "daily", cardIds: SPREAD }],
    ["a reflection with one card", { readingType: "reflection", cardIds: ["the-fool"] }],
    ["an unknown reading type", { readingType: "celtic-cross", cardIds: SPREAD }],
  ])("rejects %s", (_, body) => {
    expect(readingRequestSchema.safeParse(body).success).toBe(false);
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
  const readingResponseSchema = readingResponseFor(SPREAD);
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

  it("keeps the cards together for several cards, defaults it to empty, and drops it for one card", () => {
    expect(readingResponseSchema.parse({ ...reading, together: "Taken together." }).together).toBe("Taken together.");
    expect(readingResponseSchema.parse(reading).together).toBe("");
    expect(readingResponseFor(["the-sun"]).parse({ ...reading, together: "x" }).together).toBe("");
    expect(readingResponseSchema.parse({ ...reading, together: null }).together).toBe("");
    expect(readingResponseSchema.parse({ ...reading, together: 5 }).together).toBe("");
  });

  it("ends an over-long cards together at a full sentence", () => {
    const together = "The cards lean toward rest. ".repeat(100);
    const result = readingResponseSchema.parse({ ...reading, together }).together ?? "";
    expect(result.length).toBeLessThanOrEqual(READING_TEXT_LIMITS.together);
    expect(result).toMatch(/rest\.$/);
  });

  it("fits a daily card's reading to its one card", () => {
    const result = readingResponseFor(["the-sun"]).parse({ ...reading, position_labels: [""] });

    expect(result.position_labels).toEqual(["today"]);
    expect(result.interpretations).toEqual([interpretation]);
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

  it.each([
    ["3", SPREAD],
    ["7", ["the-fool", "the-magician", "the-high-priestess", "the-empress", "the-emperor", "the-lovers", "the-sun"]],
  ])("keeps the largest %s-card reading under the database's 64 KB limit (#142)", (_, cardIds) => {
    // 3 bytes per code unit is the most once control characters are dropped
    // (4 bytes for 2 units; '"' and '\\' escape to 2). Measured like the
    // database, which adds a space after each ':' and ','.
    const full = (max: number) => "€".repeat(max);
    const list = (max: number) => Array.from({ length: MAX_LIST_LENGTH }, () => full(max));
    const l = READING_TEXT_LIMITS;
    const largest = saveReadingRequestSchema.parse({
      cardIds,
      intention: null,
      reading: {
        title: full(l.title),
        summary: full(l.summary),
        position_labels: cardIds.map(() => full(l.label)),
        interpretations: cardIds.map(() => ({ short: full(l.short), long: full(l.long) })),
        reflection_questions: list(l.item),
        actions: list(l.item),
        closing: full(l.closing),
        together: full(l.together),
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
    expect(saveReadingRequestSchema.safeParse({ cardIds: SPREAD.slice(0, 2), intention: null, reading }).success).toBe(
      false
    );
  });

  it("keeps a label for each of 7 cards", () => {
    const cardIds = [
      "the-fool",
      "ace-of-cups",
      "the-tower",
      "two-of-swords",
      "page-of-wands",
      "the-star",
      "ten-of-pentacles",
    ];
    const labels = ["a", "b", "c", "d", "e", "f", "g"];
    const interpretations = cardIds.map(() => ({ short: "s", long: "l" }));
    const result = readingResponseFor(cardIds).parse({ ...reading, position_labels: labels, interpretations });
    expect(result.position_labels).toEqual(labels);
  });

  it("cuts a long interpretation at its last sentence, or its last word with an ellipsis", () => {
    expect(truncateAtSentence("Short enough.", 20)).toBe("Short enough.");
    expect(truncateAtSentence("One sentence here. Another one that is far too long", 30)).toBe("One sentence here.");
    expect(truncateAtSentence("no sentence ends anywhere in this text", 20)).toBe("no sentence ends…");
  });

  it("saves a deeper reading with its 7 interpretations, each long one shortened", () => {
    const cardIds = [
      "the-fool",
      "ace-of-cups",
      "the-tower",
      "two-of-swords",
      "page-of-wands",
      "the-star",
      "ten-of-pentacles",
    ];
    const interpretations = cardIds.map(() => ({ short: "s", long: "x".repeat(3000) }));
    const result = saveReadingRequestSchema.parse({
      cardIds,
      intention: null,
      reading: { ...reading, interpretations },
    });

    expect(result.cardIds.map(({ position }) => position)).toEqual([
      "past",
      "present",
      "hidden",
      "obstacle",
      "others",
      "advice",
      "direction",
    ]);
    for (const { long } of result.reading.interpretations)
      expect(long.length).toBeLessThanOrEqual(LONG_LIMIT_MANY_CARDS);
  });

  it("saves a daily card with its one interpretation", () => {
    const result = saveReadingRequestSchema.parse({ cardIds: ["the-sun"], intention: null, reading });

    expect(result.cardIds.map(({ position }) => position)).toEqual(["today"]);
    expect(result.reading.interpretations).toHaveLength(1);
    expect(result.reading.position_labels).toEqual(["a"]);
  });
});
