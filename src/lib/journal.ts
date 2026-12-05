import { z } from "zod";

// z.guid() rather than z.uuid(): ids only need the canonical 8-4-4-4-12 hex
// form, not RFC 9562 version and variant bits (Postgres doesn't check them).
const readingIdSchema = z.guid();

/** Whether `id` can be a reading id; anything else can't match a row. */
export function isReadingId(id: string): boolean {
  return readingIdSchema.safeParse(id).success;
}

/** The outcome of loading journal data, so pages never mistake an error for "nothing saved". */
export type LoadResult<T> =
  | { status: "ok"; data: T }
  | { status: "not_found" }
  | { status: "error" };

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
