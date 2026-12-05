import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { deleteOutcome, isReadingId, journalEntryResult, journalListResult } from "./journal";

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
