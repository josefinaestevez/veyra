import { describe, expect, it } from "vitest";
import {
  EMAIL_PENDING_TTL_MS,
  OAUTH_PENDING_TTL_MS,
  PENDING_READING_KEY,
  SAVED_READING_KEY,
  autoSaveDecision,
  lastSavedPendingReading,
  markPendingReadingSaved,
  savedElsewhere,
  bindPendingReading,
  clearPendingReading,
  createNonce,
  findPendingReading,
  markPendingReadingAttempted,
  resumeNonce,
  resumePath,
  resumeReading,
  storePendingReading,
  withoutResumeParam,
  type PendingReadingStorage,
} from "./pending-reading";
import { ResumedSave, SaveReadingRequest } from "@/types";

const NOW = 1_800_000_000_000;
const NONCE = "3b0c8f9e8d1e4a579f7a0c6f3f0d9b21";
const USER = "6f1d2c1e-0000-4000-8000-000000000001";
const OTHER_USER = "6f1d2c1e-0000-4000-8000-000000000002";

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
    together: "Taken together, a quiet shift.",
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

/** Kept before a Google redirect: sessionStorage, whoever signs in. */
function oauthEntry(save = SAVE, nonce = NONCE, now = NOW) {
  const storage = memoryStorage();
  storePendingReading(storage, save, { now, nonce, ttlMs: OAUTH_PENDING_TTL_MS, anyUser: true });
  return storage;
}

/** Kept before an email sign-up: localStorage, tied to the account once known. */
function emailEntry(userId: string | null = USER) {
  const storage = memoryStorage();
  storePendingReading(storage, SAVE, { now: NOW, nonce: NONCE, ttlMs: EMAIL_PENDING_TTL_MS, anyUser: false });
  if (userId) bindPendingReading(storage, NONCE, userId);
  return storage;
}

const stored = (storage: { data: Map<string, string> }) => JSON.parse(storage.data.get(PENDING_READING_KEY)!);

describe("findPendingReading", () => {
  it("restores the cards, intention and reading that were stored", () => {
    const found = findPendingReading(oauthEntry(), NOW + 1000, NONCE);

    expect(found).not.toBeNull();
    const { pending } = found!;
    expect(pending.drawnCards.map(({ card }) => card.id)).toEqual(SAVE.cardIds);
    expect(pending.drawnCards.map(({ position }) => position)).toEqual(["past", "present", "future"]);
    expect(pending.intention).toBe(SAVE.intention);
    expect(pending.reading).toEqual(SAVE.reading);
    expect(found).toMatchObject({ userId: null, canAutoSave: true });
  });

  it("keeps an open reading without an intention", () => {
    expect(findPendingReading(oauthEntry({ ...SAVE, intention: null }), NOW, NONCE)?.pending.intention).toBeNull();
  });

  it("stores only what the save needs", () => {
    expect(Object.keys(stored(oauthEntry())).sort()).toEqual(["expiresAt", "nonce", "save", "user"]);
    expect(Object.keys(stored(oauthEntry()).save).sort()).toEqual(["cardIds", "intention", "reading"]);
  });

  it("leaves the entry in place, so a reload shows the reading again", () => {
    const storage = oauthEntry();
    findPendingReading(storage, NOW, NONCE);
    expect(findPendingReading(storage, NOW + 1, NONCE)).not.toBeNull();
  });

  it("keeps a Google entry up to 10 minutes and an email entry up to an hour", () => {
    expect(findPendingReading(oauthEntry(), NOW + OAUTH_PENDING_TTL_MS, NONCE)).not.toBeNull();
    expect(findPendingReading(oauthEntry(), NOW + OAUTH_PENDING_TTL_MS + 1, NONCE)).toBeNull();
    expect(findPendingReading(emailEntry(), NOW + EMAIL_PENDING_TTL_MS, NONCE)).not.toBeNull();
    expect(findPendingReading(emailEntry(), NOW + EMAIL_PENDING_TTL_MS + 1, NONCE)).toBeNull();
  });

  it("removes an expired entry, even on a visit without the code", () => {
    const storage = oauthEntry();
    expect(findPendingReading(storage, NOW + OAUTH_PENDING_TTL_MS + 1, null)).toBeNull();
    expect(storage.data.has(PENDING_READING_KEY)).toBe(false);
  });

  it("drops an entry set to expire further ahead than any is kept (clock changes, tampering)", () => {
    const storage = oauthEntry(SAVE, NONCE, NOW + EMAIL_PENDING_TTL_MS);
    expect(findPendingReading(storage, NOW, NONCE)).toBeNull();
    expect(storage.data.has(PENDING_READING_KEY)).toBe(false);
  });

  it("only restores through the return URL that carries the same code", () => {
    const storage = oauthEntry();
    expect(findPendingReading(storage, NOW, null)).toBeNull();
    expect(findPendingReading(storage, NOW, "another-code")).toBeNull();
  });

  it("leaves another sign-in's entry alone (e.g. another tab waiting for its confirmation email)", () => {
    const storage = emailEntry();
    expect(findPendingReading(storage, NOW, "another-code")).toBeNull();
    expect(findPendingReading(storage, NOW, null)).toBeNull();
    expect(findPendingReading(storage, NOW, NONCE)).not.toBeNull();
  });

  it.each([
    ["empty string", ""],
    ["malformed JSON", "{not json"],
    ["JSON null", "null"],
    ["a number", "42"],
    ["missing code", JSON.stringify({ expiresAt: NOW + 1000, user: "*", save: SAVE })],
    ["missing expiry", JSON.stringify({ nonce: NONCE, user: "*", save: SAVE })],
    ["a user that is not a string", JSON.stringify({ nonce: NONCE, expiresAt: NOW + 1000, user: 1, save: SAVE })],
    ["missing reading", JSON.stringify({ nonce: NONCE, expiresAt: NOW + 1000, user: "*" })],
    [
      "unknown card",
      JSON.stringify({
        nonce: NONCE,
        expiresAt: NOW + 1000,
        user: "*",
        save: { ...SAVE, cardIds: ["not-a-card", "the-fool", "the-magician"] },
      }),
    ],
    [
      "duplicate cards",
      JSON.stringify({
        nonce: NONCE,
        expiresAt: NOW + 1000,
        user: "*",
        save: { ...SAVE, cardIds: ["the-fool", "the-fool", "the-magician"] },
      }),
    ],
    [
      "missing interpretations",
      JSON.stringify({
        nonce: NONCE,
        expiresAt: NOW + 1000,
        user: "*",
        save: { ...SAVE, reading: { ...SAVE.reading, interpretations: [] } },
      }),
    ],
  ])("returns null for %s and removes it", (_label, raw) => {
    const storage = memoryStorage({ [PENDING_READING_KEY]: raw });
    expect(findPendingReading(storage, NOW, NONCE)).toBeNull();
    expect(storage.data.has(PENDING_READING_KEY)).toBe(false);
  });

  it("returns null when nothing is stored", () => {
    expect(findPendingReading(memoryStorage(), NOW, NONCE)).toBeNull();
  });
});

describe("who may have it saved automatically", () => {
  it("Google: whoever comes back signed in", () => {
    expect(findPendingReading(oauthEntry(), NOW, NONCE)).toMatchObject({ userId: null, canAutoSave: true });
  });

  it("email sign-up: only the account that signed up", () => {
    expect(findPendingReading(emailEntry(USER), NOW, NONCE)).toMatchObject({ userId: USER, canAutoSave: true });
  });

  it("email sign-up whose account was never known: nobody", () => {
    expect(findPendingReading(emailEntry(null), NOW, NONCE)).toMatchObject({ userId: null, canAutoSave: false });
  });

  it("binds only the entry with the same code", () => {
    const storage = emailEntry(null);
    expect(bindPendingReading(storage, "another-code", OTHER_USER)).toBe(false);
    expect(findPendingReading(storage, NOW, NONCE)?.canAutoSave).toBe(false);
  });

  it("never again once the automatic save was started", () => {
    const storage = oauthEntry();
    expect(markPendingReadingAttempted(storage, NONCE)).toBe(true);
    expect(findPendingReading(storage, NOW, NONCE)).toMatchObject({ canAutoSave: false });
    // The reading itself is still there to show after a reload.
    expect(findPendingReading(storage, NOW, NONCE)?.pending.reading).toEqual(SAVE.reading);
  });

  it("marking does not touch another sign-in's entry", () => {
    const storage = oauthEntry();
    expect(markPendingReadingAttempted(storage, "another-code")).toBe(false);
    expect(findPendingReading(storage, NOW, NONCE)?.canAutoSave).toBe(true);
  });
});

describe("storing and clearing", () => {
  it("a newer store replaces the previous reading", () => {
    const storage = oauthEntry(SAVE, "old");
    storePendingReading(
      storage,
      { ...SAVE, intention: "Another question?" },
      {
        now: NOW + 1,
        nonce: NONCE,
        ttlMs: OAUTH_PENDING_TTL_MS,
        anyUser: true,
      }
    );
    expect(findPendingReading(storage, NOW + 2, NONCE)?.pending.intention).toBe("Another question?");
    expect(findPendingReading(storage, NOW + 2, "old")).toBeNull();
  });

  it("clears the entry for a code, and only that one", () => {
    const storage = oauthEntry();
    clearPendingReading(storage, "another-code");
    expect(storage.data.has(PENDING_READING_KEY)).toBe(true);
    clearPendingReading(storage, NONCE);
    expect(storage.data.has(PENDING_READING_KEY)).toBe(false);
  });

  it("clears any entry without a code (sign-out)", () => {
    const storage = emailEntry();
    clearPendingReading(storage);
    expect(storage.data.has(PENDING_READING_KEY)).toBe(false);
  });

  it("ignores storage that throws (blocked or full)", () => {
    const storage = throwingStorage();
    expect(
      storePendingReading(storage, SAVE, { now: NOW, nonce: NONCE, ttlMs: OAUTH_PENDING_TTL_MS, anyUser: true })
    ).toBe(false);
    expect(findPendingReading(storage, NOW, NONCE)).toBeNull();
    expect(bindPendingReading(storage, NONCE, USER)).toBe(false);
    expect(markPendingReadingAttempted(storage, NONCE)).toBe(false);
    expect(() => clearPendingReading(storage)).not.toThrow();
    expect(() => clearPendingReading(storage, NONCE)).not.toThrow();
  });
});

describe("resumeReading (the reading page opening)", () => {
  it("restores the reading for the code in the URL, to save it automatically", () => {
    const resumed = resumeReading([oauthEntry()], `?resume=${NONCE}`, NOW);
    expect(resumed?.pending.reading).toEqual(SAVE.reading);
    expect(resumed?.resume).toEqual<ResumedSave>({ nonce: NONCE, userId: null, autoSave: true });
  });

  it("finds an email sign-up's entry in the second storage (the confirmation link's new tab)", () => {
    const sessionStore = memoryStorage();
    const resumed = resumeReading([sessionStore, emailEntry()], `?resume=${NONCE}`, NOW);
    expect(resumed?.resume).toEqual<ResumedSave>({ nonce: NONCE, userId: USER, autoSave: true });
  });

  it("restores nothing on an ordinary visit or for an unknown code", () => {
    expect(resumeReading([oauthEntry()], "", NOW)).toBeNull();
    expect(resumeReading([oauthEntry()], "?resume=unknown", NOW)).toBeNull();
    expect(resumeReading([], `?resume=${NONCE}`, NOW)).toBeNull();
  });

  it("after a failed sign-in shows the reading but never saves it, not even after a reload", () => {
    const storage = oauthEntry();
    const failed = resumeReading([storage], `?resume=${NONCE}&auth_error=1`, NOW);
    expect(failed?.pending.reading).toEqual(SAVE.reading);
    expect(failed?.resume.autoSave).toBe(false);

    // The error flag dismissed, then a reload: still not saved automatically.
    expect(resumeReading([storage], `?resume=${NONCE}`, NOW)?.resume.autoSave).toBe(false);
  });

  it("a reload after the automatic save started shows the reading without saving it again", () => {
    const storage = oauthEntry();
    markPendingReadingAttempted(storage, NONCE);
    const resumed = resumeReading([storage], `?resume=${NONCE}`, NOW + 60_000);
    expect(resumed?.pending.reading).toEqual(SAVE.reading);
    expect(resumed?.resume.autoSave).toBe(false);
  });

  it("a reading that was saved, or reset, is gone", () => {
    const storage = oauthEntry();
    clearPendingReading(storage, NONCE);
    expect(resumeReading([storage], `?resume=${NONCE}`, NOW)).toBeNull();
  });
});

describe("saved in another tab (email sign-up's first tab)", () => {
  it("the saving tab records the code, and the first tab recognises its own reading", () => {
    const local = memoryStorage();
    markPendingReadingSaved(local, NONCE);

    expect(lastSavedPendingReading(local)).toBe(NONCE);
    expect(savedElsewhere(SAVED_READING_KEY, lastSavedPendingReading(local), new Set([NONCE]))).toBe(true);
  });

  it("ignores another reading's code, other keys, and a cleared marker", () => {
    expect(savedElsewhere(SAVED_READING_KEY, "another-code", [NONCE])).toBe(false);
    expect(savedElsewhere(PENDING_READING_KEY, NONCE, [NONCE])).toBe(false);
    expect(savedElsewhere(SAVED_READING_KEY, null, [NONCE])).toBe(false);
    // storage.clear() in another tab fires an event with a null key.
    expect(savedElsewhere(null, null, [NONCE])).toBe(false);
    // A tab with nothing kept (e.g. after a reset) never switches.
    expect(savedElsewhere(SAVED_READING_KEY, NONCE, [])).toBe(false);
  });

  it("ignores storage that throws", () => {
    expect(() => markPendingReadingSaved(throwingStorage(), NONCE)).not.toThrow();
    expect(lastSavedPendingReading(throwingStorage())).toBeNull();
  });
});

describe("autoSaveDecision", () => {
  const anyone: ResumedSave = { nonce: NONCE, userId: null, autoSave: true };
  const onlyUser: ResumedSave = { nonce: NONCE, userId: USER, autoSave: true };

  it("waits for the auth state to settle", () => {
    expect(autoSaveDecision(anyone, { isLoading: true, userId: null })).toBe("wait");
  });

  it("saves once signed in", () => {
    expect(autoSaveDecision(anyone, { isLoading: false, userId: USER })).toBe("save");
    expect(autoSaveDecision(onlyUser, { isLoading: false, userId: USER })).toBe("save");
  });

  it("skips without a session (cancelled sign-in, getUser failed)", () => {
    expect(autoSaveDecision(anyone, { isLoading: false, userId: null })).toBe("skip");
  });

  it("skips for an account other than the one that signed up", () => {
    expect(autoSaveDecision(onlyUser, { isLoading: false, userId: OTHER_USER })).toBe("skip");
  });

  it("skips when the save is not to run automatically (tried once, failed sign-in) or nothing was restored", () => {
    expect(autoSaveDecision({ ...anyone, autoSave: false }, { isLoading: false, userId: USER })).toBe("skip");
    expect(autoSaveDecision(null, { isLoading: false, userId: USER })).toBe("skip");
    expect(autoSaveDecision(null, { isLoading: true, userId: null })).toBe("skip");
  });
});

describe("resumePath, resumeNonce and withoutResumeParam", () => {
  it("round-trips the code through the return path", () => {
    const path = resumePath("/reading", NONCE);
    expect(path).toBe(`/reading?resume=${NONCE}`);
    expect(resumeNonce(new URL(path, "https://veyra.example").search)).toBe(NONCE);
  });

  it("keeps other query parameters", () => {
    expect(resumePath("/reading?x=1", "n")).toBe("/reading?x=1&resume=n");
    expect(withoutResumeParam("https://veyra.example/reading?x=1&resume=n#top")).toBe("/reading?x=1#top");
    expect(withoutResumeParam("/reading?resume=n")).toBe("/reading");
  });

  it("creates distinct URL-safe codes", () => {
    const a = createNonce();
    expect(a).toMatch(/^[0-9a-f]{32}$/);
    expect(createNonce()).not.toBe(a);
  });

  it("finds no code in an ordinary visit", () => {
    expect(resumeNonce("")).toBeNull();
    expect(resumeNonce("?x=1")).toBeNull();
  });
});
