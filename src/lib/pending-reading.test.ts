import { describe, expect, it } from "vitest";
import {
  PENDING_READING_KEY,
  PENDING_READING_TTL_MS,
  clearPendingReading,
  parsePendingReading,
  serializePendingReading,
  storePendingReading,
  takePendingReading,
  type PendingReadingStorage,
} from "./pending-reading";
import { SaveReadingRequest } from "@/types";

const NOW = 1_800_000_000_000;

const SAVE: SaveReadingRequest = {
  cardIds: ["the-fool", "the-magician", "the-high-priestess"],
  intention: "What do I need to let go of?",
  reading: {
    title: "The Quiet Threshold",
    summary: "A summary.",
    position_labels: ["The Root", "The Tension", "The Invitation"],
    interpretations: [0, 1, 2].map((i) => ({ short: `Short ${i}`, long: `Long ${i}` })),
    reflection_questions: ["What are you holding on to?"],
    actions: ["Take a slow walk."],
    closing: "You already know more than you think.",
  },
};

function memoryStorage(initial: Record<string, string> = {}): PendingReadingStorage & { data: Map<string, string> } {
  const data = new Map(Object.entries(initial));
  return {
    data,
    getItem: (key) => data.get(key) ?? null,
    setItem: (key, value) => void data.set(key, value),
    removeItem: (key) => void data.delete(key),
  };
}

function throwingStorage(): PendingReadingStorage {
  const fail = () => {
    throw new Error("SecurityError");
  };
  return { getItem: fail, setItem: fail, removeItem: fail };
}

describe("parsePendingReading", () => {
  it("restores the cards, intention and reading that were stored", () => {
    const pending = parsePendingReading(serializePendingReading(SAVE, NOW), NOW + 1000);

    expect(pending).not.toBeNull();
    expect(pending!.drawnCards.map(({ card }) => card.id)).toEqual(SAVE.cardIds);
    expect(pending!.drawnCards.map(({ position }) => position)).toEqual(["past", "present", "future"]);
    expect(pending!.intention).toBe(SAVE.intention);
    expect(pending!.reading).toEqual(SAVE.reading);
  });

  it("keeps an open reading without an intention", () => {
    const pending = parsePendingReading(serializePendingReading({ ...SAVE, intention: null }, NOW), NOW);
    expect(pending?.intention).toBeNull();
  });

  it("accepts a reading right up to the expiry", () => {
    const raw = serializePendingReading(SAVE, NOW);
    expect(parsePendingReading(raw, NOW + PENDING_READING_TTL_MS)).not.toBeNull();
  });

  it("drops an expired reading", () => {
    const raw = serializePendingReading(SAVE, NOW);
    expect(parsePendingReading(raw, NOW + PENDING_READING_TTL_MS + 1)).toBeNull();
  });

  it("drops a reading stored in the future (clock changes, tampering)", () => {
    expect(parsePendingReading(serializePendingReading(SAVE, NOW + 60_000), NOW)).toBeNull();
  });

  it.each([
    ["nothing stored", null],
    ["empty string", ""],
    ["malformed JSON", "{not json"],
    ["JSON null", "null"],
    ["a number", "42"],
    ["missing timestamp", JSON.stringify({ save: SAVE })],
    ["missing reading", JSON.stringify({ savedAt: NOW })],
    ["unknown card", serializePendingReading({ ...SAVE, cardIds: ["not-a-card", "the-fool", "the-magician"] }, NOW)],
    ["duplicate cards", serializePendingReading({ ...SAVE, cardIds: ["the-fool", "the-fool", "the-magician"] }, NOW)],
    [
      "missing interpretations",
      serializePendingReading({ ...SAVE, reading: { ...SAVE.reading, interpretations: [] } }, NOW),
    ],
  ])("returns null for %s", (_label, raw) => {
    expect(parsePendingReading(raw, NOW)).toBeNull();
  });
});

describe("storing and taking a pending reading", () => {
  it("restores a stored reading exactly once", () => {
    const storage = memoryStorage();
    storePendingReading(storage, SAVE, NOW);
    expect(storage.data.has(PENDING_READING_KEY)).toBe(true);

    const first = takePendingReading(storage, NOW + 5_000);
    expect(first?.intention).toBe(SAVE.intention);
    expect(storage.data.has(PENDING_READING_KEY)).toBe(false);

    // A second mount (or reload) finds nothing, so the save cannot run twice.
    expect(takePendingReading(storage, NOW + 6_000)).toBeNull();
  });

  it("removes an expired or invalid entry when taking it", () => {
    const storage = memoryStorage({ [PENDING_READING_KEY]: "{not json" });
    expect(takePendingReading(storage, NOW)).toBeNull();
    expect(storage.data.has(PENDING_READING_KEY)).toBe(false);
  });

  it("a newer store replaces the previous reading", () => {
    const storage = memoryStorage();
    storePendingReading(storage, SAVE, NOW);
    storePendingReading(storage, { ...SAVE, intention: "Another question?" }, NOW + 1);
    expect(takePendingReading(storage, NOW + 2)?.intention).toBe("Another question?");
  });

  it("clears a stored reading", () => {
    const storage = memoryStorage();
    storePendingReading(storage, SAVE, NOW);
    clearPendingReading(storage);
    expect(takePendingReading(storage, NOW)).toBeNull();
  });

  it("ignores storage that throws (blocked or full)", () => {
    const storage = throwingStorage();
    expect(() => storePendingReading(storage, SAVE, NOW)).not.toThrow();
    expect(takePendingReading(storage, NOW)).toBeNull();
    expect(() => clearPendingReading(storage)).not.toThrow();
  });
});
