import { describe, expect, it } from "vitest";
import { MAX_INPUT_LENGTH, feedbackRequestSchema, readingRequestSchema } from "./schemas";

describe("readingRequestSchema", () => {
  it("accepts card ids and rebuilds the spread", () => {
    const result = readingRequestSchema.parse({
      cardIds: ["the-fool"],
      language: "es",
      intention: "  What am I avoiding?  ",
    });

    expect(result.cardIds[0].card.name).toBe("The Fool");
    expect(result.language).toBe("es");
    expect(result.intention).toBe("What am I avoiding?");
  });

  it("normalises missing or blank intention to null and unknown language to en", () => {
    const result = readingRequestSchema.parse({ cardIds: ["the-fool"], language: "fr", intention: "   " });

    expect(result.intention).toBeNull();
    expect(result.language).toBe("en");
  });

  it.each([
    ["unknown card id", { cardIds: ["not-a-card"] }],
    ["duplicate ids", { cardIds: ["the-fool", "the-fool"] }],
    ["no cards", { cardIds: [] }],
    ["too many cards", { cardIds: ["the-fool", "the-magician", "the-empress", "the-emperor"] }],
    ["client-supplied card objects", { cards: [{ card: { name: "x", keywords: [] }, position: "past" }] }],
    ["overlong intention", { cardIds: ["the-fool"], intention: "a".repeat(MAX_INPUT_LENGTH + 1) }],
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
