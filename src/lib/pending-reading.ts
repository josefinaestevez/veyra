import { AUTH_ERROR_PARAM, RESUME_PARAM } from "@/lib/safe-redirect";
import { saveReadingRequestSchema } from "@/lib/schemas";
import { DrawnCard, ReadingResponse, ResumedSave, SaveReadingRequest } from "@/types";

/**
 * Keeps a guest's reading when signing in leaves the page, so it can be shown
 * again and saved to the journal once they are back and signed in. The
 * in-memory "save after sign-in" callback cannot survive that, so the reading
 * is written to Web Storage first:
 *
 * - Google and Apple sign-in come back to the same tab, so it uses sessionStorage (this
 *   tab only, gone when the tab closes) for 10 minutes.
 * - The email confirmation link of a sign-up opens in a new tab, which cannot
 *   see the first tab's sessionStorage, so it uses localStorage for an hour
 *   (as long as Supabase's confirmation link lasts). That entry is tied to the
 *   account that signed up: no other account can have it saved automatically.
 *
 * There is one entry per storage; a newer one replaces it. It carries a random
 * one-time code that also goes into the return URL (`?resume=<code>`), and it
 * is only shown again on a page reached through that URL, so an entry left by
 * an abandoned sign-in never resurfaces on its own. It is removed once the
 * reading is saved, when the reader starts a new reading, on sign-out, and once
 * expired. Until then a reload shows it again (e.g. after a failed save), but
 * it is saved automatically at most once: the entry is marked before that save
 * starts, and after that only the reader's own click saves it.
 *
 * Kept free of React so it can be unit tested: callers pass the storage and the
 * current time.
 */

// The storage keys keep the app's old name (Veyra), so a reading kept before the rename still comes back (#250).
export const PENDING_READING_KEY = "veyra:pending-reading";

/** Google or Apple sign-in: long enough for the round trip, short enough not to linger. */
export const OAUTH_PENDING_TTL_MS = 10 * 60 * 1000;

/** Email sign-up: Supabase's confirmation link expires after an hour by default. */
export const EMAIL_PENDING_TTL_MS = 60 * 60 * 1000;

export { AUTH_ERROR_PARAM, RESUME_PARAM };

/** The subset of the Web Storage API used here. */
export type PendingReadingStorage = Pick<Storage, "getItem" | "setItem" | "removeItem">;

export interface PendingReading {
  drawnCards: DrawnCard[];
  intention: string | null;
  reading: ReadingResponse;
}

/** Who may have the reading saved automatically on return. */
const ANY_USER = "*";

interface StoredPendingReading {
  nonce: string;
  expiresAt: number;
  /**
   * ANY_USER: whoever signs in (Google or Apple, same tab). A user id: only that account
   * (email sign-up). Unset while not known yet: nobody.
   */
  user?: string;
  /** The automatic save has been started once; never again. */
  attempted?: boolean;
  save: SaveReadingRequest;
}

export interface FoundPendingReading {
  pending: PendingReading;
  /** null: whoever signs in. */
  userId: string | null;
  /** False once the automatic save was tried, or when no account may have it saved yet. */
  canAutoSave: boolean;
}

/**
 * A random one-time code. Uses getRandomValues, which unlike randomUUID is
 * also available outside secure contexts (e.g. http on a LAN address).
 */
export function createNonce(): string {
  const bytes = crypto.getRandomValues(new Uint8Array(16));
  return Array.from(bytes, (byte) => byte.toString(16).padStart(2, "0")).join("");
}

/** The path to come back to after sign-in, with the code added to its query. */
export function resumePath(path: string, nonce: string): string {
  const url = new URL(path, "http://localhost");
  url.searchParams.set(RESUME_PARAM, nonce);
  return `${url.pathname}${url.search}`;
}

/** The code in a query string such as `location.search`, if any. */
export function resumeNonce(search: string): string | null {
  return new URLSearchParams(search).get(RESUME_PARAM);
}

/** The same URL (path, query and hash) without the one-time code. */
export function withoutResumeParam(href: string): string {
  const url = new URL(href, "http://localhost");
  url.searchParams.delete(RESUME_PARAM);
  return `${url.pathname}${url.search}${url.hash}`;
}

function readEntry(raw: string | null): StoredPendingReading | null {
  if (!raw) return null;
  let stored: unknown;
  try {
    stored = JSON.parse(raw);
  } catch {
    return null;
  }
  if (typeof stored !== "object" || stored === null) return null;
  const entry = stored as Partial<StoredPendingReading>;
  if (typeof entry.nonce !== "string" || typeof entry.expiresAt !== "number") return null;
  if (entry.user !== undefined && typeof entry.user !== "string") return null;
  return entry as StoredPendingReading;
}

/** Expired, or set to last longer than any entry is ever kept (clock changes, tampering). */
function isExpired(entry: StoredPendingReading, now: number): boolean {
  const left = entry.expiresAt - now;
  return left < 0 || left > EMAIL_PENDING_TTL_MS;
}

/**
 * Stores the reading to save on return. `userId` is ANY (whoever signs in) or
 * left out until the account is known (see bindPendingReading). Best effort:
 * storage can be full or blocked, and then the reading is just not kept.
 */
export function storePendingReading(
  storage: PendingReadingStorage,
  save: SaveReadingRequest,
  { now, nonce, ttlMs, anyUser }: { now: number; nonce: string; ttlMs: number; anyUser: boolean }
): boolean {
  const entry: StoredPendingReading = {
    nonce,
    expiresAt: now + ttlMs,
    ...(anyUser ? { user: ANY_USER } : {}),
    save,
  };
  try {
    storage.setItem(PENDING_READING_KEY, JSON.stringify(entry));
    return true;
  } catch {
    // The sign-in still works, only the reading is not kept.
    return false;
  }
}

function updateEntry(
  storage: PendingReadingStorage,
  nonce: string,
  change: (entry: StoredPendingReading) => StoredPendingReading
): boolean {
  try {
    const entry = readEntry(storage.getItem(PENDING_READING_KEY));
    if (!entry || entry.nonce !== nonce) return false;
    storage.setItem(PENDING_READING_KEY, JSON.stringify(change(entry)));
    return true;
  } catch {
    return false;
  }
}

/** Email sign-up awaiting confirmation: only this account may have the reading saved on return. */
export function bindPendingReading(storage: PendingReadingStorage, nonce: string, userId: string): boolean {
  return updateEntry(storage, nonce, (entry) => ({ ...entry, user: userId }));
}

/**
 * Marks the automatic save as started (or ruled out), so a reload or a second
 * tab shows the reading without saving it again.
 */
export function markPendingReadingAttempted(storage: PendingReadingStorage, nonce: string): boolean {
  return updateEntry(storage, nonce, (entry) => ({ ...entry, attempted: true }));
}

/**
 * The stored reading for this code, or null if there is none, or it is
 * malformed, expired, for another code, or no longer valid (e.g. a card id
 * that is not in the deck). Cards are rebuilt from the deck by id, as the save
 * endpoint does. The entry is left in place (see the module comment); one that
 * is malformed, invalid or expired is removed.
 */
export function findPendingReading(
  storage: PendingReadingStorage,
  now: number,
  nonce: string | null
): FoundPendingReading | null {
  let raw: string | null;
  try {
    raw = storage.getItem(PENDING_READING_KEY);
  } catch {
    return null;
  }
  if (raw === null) return null;

  const entry = readEntry(raw);
  const parsed = entry && saveReadingRequestSchema.safeParse(entry.save);
  if (!entry || !parsed?.success || isExpired(entry, now)) {
    clearPendingReading(storage);
    return null;
  }
  // Another sign-in's entry (possibly another tab's email sign-up): leave it.
  if (!nonce || entry.nonce !== nonce) return null;

  const { cardIds, intention, reading } = parsed.data;
  const userId = entry.user === ANY_USER ? null : (entry.user ?? null);
  return {
    pending: { drawnCards: cardIds, intention, reading },
    userId,
    canAutoSave: !entry.attempted && entry.user !== undefined,
  };
}

/** Removes the stored reading; with a code, only if it is the entry for that code. */
export function clearPendingReading(storage: PendingReadingStorage, nonce?: string): void {
  try {
    if (nonce !== undefined) {
      const entry = readEntry(storage.getItem(PENDING_READING_KEY));
      if (entry?.nonce !== nonce) return;
    }
    storage.removeItem(PENDING_READING_KEY);
  } catch {
    // Storage blocked: there is nothing stored to clear.
  }
}

/**
 * What the reading page restores when it opens at `search`: the reading kept
 * for the `?resume=` code, from the first storage that has it. After a failed
 * sign-in (`auth_error=1`) it is shown but never saved automatically, not even
 * after a reload, since nobody signed in for it.
 */
export function resumeReading(
  stores: PendingReadingStorage[],
  search: string,
  now: number
): { pending: PendingReading; resume: ResumedSave } | null {
  const params = new URLSearchParams(search);
  const nonce = params.get(RESUME_PARAM);
  const authFailed = params.get(AUTH_ERROR_PARAM) === "1";

  for (const storage of stores) {
    const found = findPendingReading(storage, now, nonce);
    if (!found || !nonce) continue;
    if (authFailed) markPendingReadingAttempted(storage, nonce);
    return {
      pending: found.pending,
      resume: { nonce, userId: found.userId, autoSave: found.canAutoSave && !authFailed },
    };
  }
  return null;
}

export type AutoSaveDecision = "wait" | "save" | "skip";

/**
 * Whether a restored reading is saved now that the auth state is known: only
 * once auth has settled, only with a signed-in user, and only for the account
 * the entry is tied to (if any). "skip" is final: the reader can still save
 * with the button.
 */
export function autoSaveDecision(
  resume: ResumedSave | null,
  auth: { isLoading: boolean; userId: string | null }
): AutoSaveDecision {
  if (!resume?.autoSave) return "skip";
  if (auth.isLoading) return "wait";
  if (!auth.userId) return "skip";
  if (resume.userId !== null && resume.userId !== auth.userId) return "skip";
  return "save";
}

function webStorage(kind: "sessionStorage" | "localStorage"): PendingReadingStorage | null {
  try {
    return typeof window === "undefined" ? null : window[kind];
  } catch {
    return null;
  }
}

/** sessionStorage, or null where it is unavailable (server render, blocked storage). */
export function browserSessionStorage(): PendingReadingStorage | null {
  return webStorage("sessionStorage");
}

/** localStorage, or null where it is unavailable (server render, blocked storage). */
export function browserLocalStorage(): PendingReadingStorage | null {
  return webStorage("localStorage");
}

/** The storages a kept reading may be in: this tab's first. */
export function pendingReadingStores(): PendingReadingStorage[] {
  return [browserSessionStorage(), browserLocalStorage()].filter((s): s is PendingReadingStorage => s !== null);
}

/** Forgets kept readings: those for the given codes, or all of them (sign-out). */
export function forgetPendingReadings(nonces?: Iterable<string>): void {
  for (const storage of pendingReadingStores()) {
    if (nonces === undefined) {
      clearPendingReading(storage);
    } else {
      for (const nonce of nonces) clearPendingReading(storage, nonce);
    }
  }
  if (nonces === undefined) {
    const local = browserLocalStorage();
    if (local) clearSavedMarker(local);
  }
}

/**
 * localStorage key holding the code of the last kept reading that was saved.
 * The tab that asked for an email sign-up still shows that reading; this key's
 * `storage` event tells it the confirmation link's tab saved it, so it shows
 * "saved" instead of offering a second save. Holds only the code.
 */
export const SAVED_READING_KEY = "veyra:pending-reading-saved";

/** Records that the kept reading with this code was saved (best effort). */
export function markPendingReadingSaved(storage: PendingReadingStorage, nonce: string): void {
  try {
    storage.setItem(SAVED_READING_KEY, nonce);
  } catch {
    // Storage blocked: other tabs just keep offering Save to journal.
  }
}

function clearSavedMarker(storage: PendingReadingStorage): void {
  try {
    storage.removeItem(SAVED_READING_KEY);
  } catch {
    // Nothing stored to clear.
  }
}

/**
 * Whether a `storage` event (or the current value of SAVED_READING_KEY, read
 * when the tab becomes visible) says one of these kept readings was saved.
 */
export function savedElsewhere(key: string | null, value: string | null, nonces: Iterable<string>): boolean {
  if (key !== SAVED_READING_KEY || !value) return false;
  for (const nonce of nonces) if (nonce === value) return true;
  return false;
}

/** The code of the last kept reading saved in this browser, if any. */
export function lastSavedPendingReading(storage: PendingReadingStorage): string | null {
  try {
    return storage.getItem(SAVED_READING_KEY);
  } catch {
    return null;
  }
}
