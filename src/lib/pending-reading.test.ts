import { describe, expect, it } from "vitest";
import {
  PENDING_READING_KEY,
  PENDING_READING_TTL_MS,
  clearPendingReading,
  createNonce,
  parsePendingReading,
  resumeNonce,
  resumePath,
  serializePendingReading,
  storePendingReading,
  takePendingReading,
  type PendingReadingStorage,
} from "./pending-reading";
import { SaveReadingRequest } from "@/types";

const NOW = 1_800_000_000_000;
const NONCE = "3b0c8f9e-8d1e-4a57-9f7a-0c6f3f0d9b21";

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

const serialized = (save: SaveReadingRequest = SAVE, savedAt = NOW) => serializePendingReading(save, savedAt, NONCE);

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
    const pending = parsePendingReading(serialized(), NOW + 1000, NONCE);

    expect(pending).not.toBeNull();
    expect(pending!.drawnCards.map(({ card }) => card.id)).toEqual(SAVE.cardIds);
    expect(pending!.drawnCards.map(({ position }) => position)).toEqual(["past", "present", "future"]);
    expect(pending!.intention).toBe(SAVE.intention);
    expect(pending!.reading).toEqual(SAVE.reading);
  });

  it("keeps an open reading without an intention", () => {
    expect(parsePendingReading(serialized({ ...SAVE, intention: null }), NOW, NONCE)?.intention).toBeNull();
  });

  it("accepts a reading right up to the expiry", () => {
    expect(parsePendingReading(serialized(), NOW + PENDING_READING_TTL_MS, NONCE)).not.toBeNull();
  });

  it("drops an expired reading", () => {
    expect(parsePendingReading(serialized(), NOW + PENDING_READING_TTL_MS + 1, NONCE)).toBeNull();
  });

  it("drops a reading stored in the future (clock changes, tampering)", () => {
    expect(parsePendingReading(serialized(SAVE, NOW + 60_000), NOW, NONCE)).toBeNull();
  });

  it("only restores through the return URL that carries the same nonce", () => {
    expect(parsePendingReading(serialized(), NOW, null)).toBeNull();
    expect(parsePendingReading(serialized(), NOW, "another-nonce")).toBeNull();
    expect(parsePendingReading(JSON.stringify({ savedAt: NOW, save: SAVE }), NOW, NONCE)).toBeNull();
  });

  it.each([
    ["nothing stored", null],
    ["empty string", ""],
    ["malformed JSON", "{not json"],
    ["JSON null", "null"],
    ["a number", "42"],
    ["missing timestamp", JSON.stringify({ nonce: NONCE, save: SAVE })],
    ["missing reading", JSON.stringify({ nonce: NONCE, savedAt: NOW })],
    ["unknown card", serialized({ ...SAVE, cardIds: ["not-a-card", "the-fool", "the-magician"] })],
    ["duplicate cards", serialized({ ...SAVE, cardIds: ["the-fool", "the-fool", "the-magician"] })],
    ["missing interpretations", serialized({ ...SAVE, reading: { ...SAVE.reading, interpretations: [] } })],
  ])("returns null for %s", (_label, raw) => {
    expect(parsePendingReading(raw, NOW, NONCE)).toBeNull();
  });
});

describe("resumePath and resumeNonce", () => {
  it("round-trips the nonce through the return path", () => {
    const path = resumePath("/reading", NONCE);
    expect(path).toBe(`/reading?resume=${NONCE}`);
    expect(resumeNonce(new URL(path, "https://veyra.example").search)).toBe(NONCE);
  });

  it("keeps other query parameters", () => {
    expect(resumePath("/reading?x=1", "n")).toBe("/reading?x=1&resume=n");
  });

  it("creates distinct URL-safe nonces", () => {
    const a = createNonce();
    expect(a).toMatch(/^[0-9a-f]{32}$/);
    expect(createNonce()).not.toBe(a);
  });

  it("finds no nonce in an ordinary visit", () => {
    expect(resumeNonce("")).toBeNull();
    expect(resumeNonce("?x=1")).toBeNull();
  });
});

describe("storing and taking a pending reading", () => {
  it("restores a stored reading exactly once", () => {
    const storage = memoryStorage();
    expect(storePendingReading(storage, SAVE, NOW, NONCE)).toBe(true);
    expect(storage.data.has(PENDING_READING_KEY)).toBe(true);

    const first = takePendingReading(storage, NOW + 5_000, NONCE);
    expect(first?.intention).toBe(SAVE.intention);
    expect(storage.data.has(PENDING_READING_KEY)).toBe(false);

    // A second mount (or reload) finds nothing, so the save cannot run twice.
    expect(takePendingReading(storage, NOW + 6_000, NONCE)).toBeNull();
  });

  it("drops an abandoned entry on a visit without the nonce", () => {
    const storage = memoryStorage();
    storePendingReading(storage, SAVE, NOW, NONCE);

    expect(takePendingReading(storage, NOW, null)).toBeNull();
    expect(storage.data.has(PENDING_READING_KEY)).toBe(false);
    // Coming back through the right URL later finds nothing either.
    expect(takePendingReading(storage, NOW, NONCE)).toBeNull();
  });

  it("removes an invalid entry when taking it", () => {
    const storage = memoryStorage({ [PENDING_READING_KEY]: "{not json" });
    expect(takePendingReading(storage, NOW, NONCE)).toBeNull();
    expect(storage.data.has(PENDING_READING_KEY)).toBe(false);
  });

  it("a newer store replaces the previous reading", () => {
    const storage = memoryStorage();
    storePendingReading(storage, SAVE, NOW, "old");
    storePendingReading(storage, { ...SAVE, intention: "Another question?" }, NOW + 1, NONCE);
    expect(takePendingReading(storage, NOW + 2, NONCE)?.intention).toBe("Another question?");
  });

  it("clears a stored reading", () => {
    const storage = memoryStorage();
    storePendingReading(storage, SAVE, NOW, NONCE);
    clearPendingReading(storage);
    expect(takePendingReading(storage, NOW, NONCE)).toBeNull();
  });

  it("ignores storage that throws (blocked or full)", () => {
    const storage = throwingStorage();
    expect(storePendingReading(storage, SAVE, NOW, NONCE)).toBe(false);
    expect(takePendingReading(storage, NOW, NONCE)).toBeNull();
    expect(() => clearPendingReading(storage)).not.toThrow();
  });
});
