import { saveReadingRequestSchema } from "@/lib/schemas";
import { DrawnCard, ReadingResponse, SaveReadingRequest } from "@/types";

/**
 * Keeps a guest's reading across the full-page Google sign-in redirect, so it
 * can be shown again and saved to the journal once they are back and signed
 * in. The in-memory "save after sign-in" callback cannot survive leaving the
 * page, so the reading is written to sessionStorage (this tab only, gone when
 * the tab closes) right before the redirect and read back exactly once.
 *
 * The entry carries a random nonce that also goes into the return URL
 * (`?resume=<nonce>`). It is only restored when the page is reached through
 * that URL, so an entry left behind by an abandoned sign-in (Back from Google,
 * a failed callback) is dropped instead of resurfacing, and being saved, on a
 * later visit.
 *
 * Kept free of React and the browser so it can be unit tested: callers pass
 * the storage and the current time.
 */

export const PENDING_READING_KEY = "veyra:pending-reading";

/** Long enough for a sign-in round trip, short enough not to linger. */
export const PENDING_READING_TTL_MS = 10 * 60 * 1000;

/** Query parameter of the return URL that carries the nonce. */
export const RESUME_PARAM = "resume";

/** The subset of the Web Storage API used here. */
export type PendingReadingStorage = Pick<Storage, "getItem" | "setItem" | "removeItem">;

export interface PendingReading {
  drawnCards: DrawnCard[];
  intention: string | null;
  reading: ReadingResponse;
}

interface StoredPendingReading {
  nonce: string;
  savedAt: number;
  save: SaveReadingRequest;
}

export function serializePendingReading(save: SaveReadingRequest, now: number, nonce: string): string {
  const stored: StoredPendingReading = { nonce, savedAt: now, save };
  return JSON.stringify(stored);
}

/**
 * A random one-time nonce. Uses getRandomValues, which unlike randomUUID is
 * also available outside secure contexts (e.g. http on a LAN address).
 */
export function createNonce(): string {
  const bytes = crypto.getRandomValues(new Uint8Array(16));
  return Array.from(bytes, (byte) => byte.toString(16).padStart(2, "0")).join("");
}

/** The path to come back to after sign-in, with the nonce added to its query. */
export function resumePath(path: string, nonce: string): string {
  const url = new URL(path, "http://localhost");
  url.searchParams.set(RESUME_PARAM, nonce);
  return `${url.pathname}${url.search}`;
}

/** The nonce in a query string such as `location.search`, if any. */
export function resumeNonce(search: string): string | null {
  return new URLSearchParams(search).get(RESUME_PARAM);
}

/**
 * Returns the stored reading, or null if it is missing, malformed, expired,
 * does not match the nonce from the return URL, or is no longer valid (e.g. a
 * card id that is not in the deck). Cards are rebuilt from the deck by id, as
 * the save endpoint does.
 */
export function parsePendingReading(
  raw: string | null,
  now: number,
  nonce: string | null,
): PendingReading | null {
  if (!raw || !nonce) return null;

  let stored: unknown;
  try {
    stored = JSON.parse(raw);
  } catch {
    return null;
  }
  if (typeof stored !== "object" || stored === null) return null;

  const { nonce: storedNonce, savedAt, save } = stored as Partial<StoredPendingReading>;
  if (storedNonce !== nonce || typeof savedAt !== "number") return null;
  const age = now - savedAt;
  if (age < 0 || age > PENDING_READING_TTL_MS) return null;

  const parsed = saveReadingRequestSchema.safeParse(save);
  if (!parsed.success) return null;
  const { cardIds, intention, reading } = parsed.data;
  return { drawnCards: cardIds, intention, reading };
}

/** Best effort: storage can be full or blocked, and then the reading is just not kept. */
export function storePendingReading(
  storage: PendingReadingStorage,
  save: SaveReadingRequest,
  now: number,
  nonce: string,
): boolean {
  try {
    storage.setItem(PENDING_READING_KEY, serializePendingReading(save, now, nonce));
    return true;
  } catch {
    // The sign-in still works, only the reading is not kept.
    return false;
  }
}

/**
 * Reads the stored reading and removes it in the same step, so a reading is
 * restored (and saved) at most once. Without a matching nonce the entry is
 * still removed: it belongs to a sign-in that never came back.
 */
export function takePendingReading(
  storage: PendingReadingStorage,
  now: number,
  nonce: string | null,
): PendingReading | null {
  try {
    const raw = storage.getItem(PENDING_READING_KEY);
    if (raw !== null) storage.removeItem(PENDING_READING_KEY);
    return parsePendingReading(raw, now, nonce);
  } catch {
    return null;
  }
}

export function clearPendingReading(storage: PendingReadingStorage): void {
  try {
    storage.removeItem(PENDING_READING_KEY);
  } catch {
    // Storage blocked: there is nothing stored to clear.
  }
}

/** sessionStorage, or null where it is unavailable (server render, blocked storage). */
export function browserSessionStorage(): PendingReadingStorage | null {
  try {
    return typeof window === "undefined" ? null : window.sessionStorage;
  } catch {
    return null;
  }
}
