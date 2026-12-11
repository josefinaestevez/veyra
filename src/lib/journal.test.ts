import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import {
  appendEntries,
  deleteOutcome,
  isReadingId,
  JOURNAL_PAGE_SIZE,
  journalEntryResult,
  journalListResult,
  journalPageRange,
  parseOffset,
  type JournalEntry,
  parseJournalEntries,
  parseSavedReading,
} from "./journal";

beforeEach(() => {
  vi.spyOn(console, "error").mockImplementation(() => {});
});

afterEach(() => {
  vi.restoreAllMocks();
});

describe("isReadingId", () => {
  it("accepts canonical uuids, with or without RFC version bits", () => {
    expect(isReadingId("aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa")).toBe(true);
    expect(isReadingId("aaaaaaaa-0000-0000-0000-000000000001")).toBe(true);
  });

  it("rejects anything else", () => {
    expect(isReadingId("not-a-uuid")).toBe(false);
    expect(isReadingId("")).toBe(false);
  });
});

describe("journalListResult", () => {
  it("returns the rows", () => {
    expect(journalListResult({ data: [{ id: "a" }], error: null })).toEqual({
      status: "ok",
      data: [{ id: "a" }],
    });
  });

  it("treats no rows as an empty journal", () => {
    expect(journalListResult({ data: null, error: null })).toEqual({ status: "ok", data: [] });
  });

  it("reports a database error instead of an empty journal, and logs it", () => {
    expect(journalListResult({ data: null, error: { message: "boom" } })).toEqual({ status: "error" });
    expect(console.error).toHaveBeenCalled();
  });
});

describe("journalEntryResult", () => {
  it("returns the entry", () => {
    expect(journalEntryResult({ data: { id: "a" }, error: null })).toEqual({
      status: "ok",
      data: { id: "a" },
    });
  });

  it("reports a missing (or someone else's) entry as not found", () => {
    expect(journalEntryResult({ data: null, error: null })).toEqual({ status: "not_found" });
  });

  it("reports a database error as an error, not as not found", () => {
    expect(journalEntryResult({ data: null, error: { message: "boom" } })).toEqual({ status: "error" });
    expect(console.error).toHaveBeenCalled();
  });
});

describe("deleteOutcome", () => {
  it("treats success as removed", () => {
    expect(deleteOutcome(200)).toBe("removed");
  });

  it("treats 404 (already gone, or not the user's) as removed", () => {
    expect(deleteOutcome(404)).toBe("removed");
  });

  it("reports an expired session separately, since retrying can't help", () => {
    expect(deleteOutcome(401)).toBe("signed_out");
  });

  it("treats server errors as errors", () => {
    expect(deleteOutcome(500)).toBe("error");
    expect(deleteOutcome(503)).toBe("error");
  });
});

describe("journalPageRange", () => {
  it("covers one page from the offset, inclusive", () => {
    expect(journalPageRange(0)).toEqual([0, JOURNAL_PAGE_SIZE - 1]);
    expect(journalPageRange(40)).toEqual([40, 40 + JOURNAL_PAGE_SIZE - 1]);
  });
});

describe("parseOffset", () => {
  it("defaults to the first page and accepts whole numbers", () => {
    expect(parseOffset(null)).toBe(0);
    expect(parseOffset("0")).toBe(0);
    expect(parseOffset("60")).toBe(60);
  });

  it("rejects anything else", () => {
    for (const value of ["", "-1", "1.5", "abc", "1e3", "1234567"]) expect(parseOffset(value)).toBeNull();
  });
});

describe("appendEntries", () => {
  const entry = (id: string): JournalEntry => ({ id, created_at: "", intention: null, drawn_cards: [], title: id });

  it("adds the new page after the current entries", () => {
    expect(appendEntries([entry("a")], [entry("b"), entry("c")]).map(({ id }) => id)).toEqual(["a", "b", "c"]);
  });

  it("skips entries already listed, so an overlapping page can't repeat them", () => {
    expect(appendEntries([entry("a"), entry("b")], [entry("b"), entry("c")]).map(({ id }) => id)).toEqual([
      "a",
      "b",
      "c",
    ]);
  });
});

describe("stored rows", () => {
  const row = {
    id: "r1",
    created_at: "2026-12-01T10:00:00Z",
    intention: null,
    drawn_cards: [{ card: { id: "the-fool" }, position: "past" }],
    reading: { title: "t", interpretations: [{ short: "s" }] },
  };

  it("accepts an older reading, filling in what it lacks", () => {
    expect(parseSavedReading(row)?.reading).toMatchObject({
      interpretations: [{ short: "s", long: "" }],
      actions: [],
      together: "",
    });
  });

  it("reads an entry whose cards together is not text", () => {
    expect(parseSavedReading({ ...row, reading: { ...row.reading, together: null } })?.reading.together).toBe("");
  });

  it("accepts a 7-card reading", () => {
    const ids = ["the-fool", "the-sun", "the-moon", "the-star", "the-tower", "the-hermit", "the-lovers"];
    const drawn_cards = ids.map((id) => ({ card: { id }, position: "past" }));
    expect(parseSavedReading({ ...row, drawn_cards })?.drawn_cards).toHaveLength(7);
  });

  it.each([
    ["more cards than any spread", { drawn_cards: Array(8).fill({ card: { id: "the-fool" }, position: "past" }) }],
    ["an empty card object", { drawn_cards: [{}] }],
    ["cards that are not a list", { drawn_cards: {} }],
    ["no cards", { drawn_cards: [] }],
    ["an unknown card without its data", { drawn_cards: [{ card: { id: "gone" }, position: "past" }] }],
    ["a reading without a title", { reading: {} }],
    ["a list of the wrong type", { reading: { title: "t", actions: "walk" } }],
  ])("rejects %s", (_label, change) => {
    expect(parseSavedReading({ ...row, ...change })).toBeNull();
  });

  it("keeps a bad list row, with its bad fields emptied", () => {
    expect(parseJournalEntries([{ id: "r1", created_at: "x", intention: 1, drawn_cards: [{}], title: null }])).toEqual([
      { id: "r1", created_at: "x", intention: null, drawn_cards: [], title: "" },
    ]);
  });
});
