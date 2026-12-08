import { z } from "@/lib/zod";
import type { DrawnCard } from "@/types";

/** How many readings the journal shows at first and each time "Load more" is pressed. */
export const JOURNAL_PAGE_SIZE = 20;

/**
 * The columns of the journal list: the title alone is pulled out of the
 * `reading` JSON, so the long interpretations never leave the database.
 */
export const JOURNAL_LIST_COLUMNS = "id, created_at, intention, drawn_cards, title:reading->>title";

/** One row of the journal list. */
export interface JournalEntry {
  id: string;
  created_at: string;
  intention: string | null;
  drawn_cards: DrawnCard[];
  title: string;
}

/** The inclusive `range()` bounds of the page of readings starting at `offset`. */
export function journalPageRange(offset: number): [from: number, to: number] {
  return [offset, offset + JOURNAL_PAGE_SIZE - 1];
}

/** A page offset from a query string value: a non-negative integer, else null. */
export function parseOffset(value: string | null): number | null {
  if (value === null) return 0;
  return /^\d{1,6}$/.test(value) ? Number(value) : null;
}

/** `current` followed by the `incoming` entries it doesn't have yet (a page can overlap after changes elsewhere). */
export function appendEntries(current: JournalEntry[], incoming: JournalEntry[]): JournalEntry[] {
  const seen = new Set(current.map(({ id }) => id));
  return [...current, ...incoming.filter(({ id }) => !seen.has(id))];
}

// z.guid() rather than z.uuid(): ids only need the canonical 8-4-4-4-12 hex
// form, not RFC 9562 version and variant bits (Postgres doesn't check them).
const readingIdSchema = z.guid();

/** Whether `id` can be a reading id; anything else can't match a row. */
export function isReadingId(id: string): boolean {
  return readingIdSchema.safeParse(id).success;
}

/** The outcome of loading journal data, so pages never mistake an error for "nothing saved". */
export type LoadResult<T> = { status: "ok"; data: T } | { status: "not_found" } | { status: "error" };

interface QueryResult<T> {
  data: T | null;
  error: unknown;
}

/** Interprets the result of the journal list query. */
export function journalListResult<T>({ data, error }: QueryResult<T[]>): LoadResult<T[]> {
  if (error) {
    console.error("Loading journal failed:", error);
    return { status: "error" };
  }
  return { status: "ok", data: data ?? [] };
}

/** Interprets the result of a `maybeSingle()` query for one journal entry. */
export function journalEntryResult<T>({ data, error }: QueryResult<T>): LoadResult<T> {
  if (error) {
    console.error("Loading journal entry failed:", error);
    return { status: "error" };
  }
  return data ? { status: "ok", data } : { status: "not_found" };
}

/**
 * What the delete button should do with a DELETE /api/readings/[id] status.
 * A 404 means the reading is missing (or not the user's), so it is already
 * gone from their journal and is treated like a successful delete. A 401
 * means the session expired, so retrying can't help.
 */
export function deleteOutcome(status: number): "removed" | "signed_out" | "error" {
  if ((status >= 200 && status < 300) || status === 404) return "removed";
  if (status === 401) return "signed_out";
  return "error";
}

/** The `error` of a refused save: the hourly limit (429), or a full journal (409) (#164). */
export const SAVE_LIMIT_ERROR = "save_limit";
export const JOURNAL_FULL_ERROR = "journal_full";
