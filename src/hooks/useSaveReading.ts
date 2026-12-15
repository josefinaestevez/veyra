"use client";

import { useState, useCallback, useEffect, useRef } from "react";
import { DrawnCard, ReadingResponse, ResumedSave, SaveReadingRequest } from "@/types";
import { useAuth } from "@/contexts/AuthContext";
import { useLanguage } from "@/contexts/LanguageContext";
import { useLeaveWarning } from "@/hooks/useLeaveWarning";
import { JOURNAL_FULL_ERROR, SAVE_LIMIT_ERROR } from "@/lib/journal";
import {
  EMAIL_PENDING_TTL_MS,
  OAUTH_PENDING_TTL_MS,
  autoSaveDecision,
  bindPendingReading,
  browserLocalStorage,
  browserSessionStorage,
  clearPendingReading,
  createNonce,
  forgetPendingReadings,
  lastSavedPendingReading,
  markPendingReadingAttempted,
  markPendingReadingSaved,
  SAVED_READING_KEY,
  savedElsewhere,
  pendingReadingStores,
  resumePath,
  storePendingReading,
  withoutResumeParam,
} from "@/lib/pending-reading";

/**
 * `limited`: the reader has saved as many readings as an hour allows;
 * `full`: their journal holds as many as it can.
 */
export type SaveState = "idle" | "saving" | "saved" | "error" | "limited" | "full";

/** Which limit refused a save, from the route's error (not any 429 on the way). */
async function refusal(res: Response): Promise<"limited" | "full" | null> {
  const body: unknown = await res.json().catch(() => null);
  const error = body && typeof body === "object" && "error" in body ? body.error : null;
  if (error === SAVE_LIMIT_ERROR) return "limited";
  if (error === JOURNAL_FULL_ERROR) return "full";
  return null;
}

interface UseSaveReadingOptions {
  reading: ReadingResponse;
  drawnCards: DrawnCard[];
  intention: string | null;
  /** Restored after a sign-in that left the page, with a save pending. */
  resume: ResumedSave | null;
}

/**
 * Saving a reading to the journal, for the page that shows it: the request,
 * the sign-in window when signed out, and keeping the reading across a
 * sign-in that leaves the page (Google, Apple, or an email confirmation link) so it
 * is saved on return. Also syncs with other tabs and moves focus to the saved
 * message. `abandon` drops all of that when the reading goes away.
 */
export function useSaveReading({ reading, drawnCards, intention, resume }: UseSaveReadingOptions) {
  const { user, isLoadingAuth, openAuthModal, expireSession } = useAuth();
  // Set below, where the sign-in window is opened; a save can need it again.
  const signInAgain = useRef(() => {});
  const [saveState, setSaveState] = useState<SaveState>("idle");
  const savedRef = useRef<HTMLParagraphElement>(null);
  const { t } = useLanguage();
  // Set when the reader pressed Save to journal (directly or through the
  // sign-in window), so the saved message can take focus from the removed
  // button. Not set for the automatic save after Google or Apple sign-in.
  const focusSavedRef = useRef(false);
  const saveRequest = useCallback(
    (): SaveReadingRequest => ({
      cardIds: drawnCards.map(({ card }) => card.id),
      intention,
      reading,
    }),
    [intention, drawnCards, reading]
  );

  // Codes of the copies of this reading kept for a sign-in that left the page
  // (the restored one included). Forgotten once saved or on a new reading.
  const keptNonces = useRef<Set<string>>(new Set(resume ? [resume.nonce] : []));
  const forgetKept = useCallback(() => {
    forgetPendingReadings(keptNonces.current);
    keptNonces.current.clear();
    const href = withoutResumeParam(window.location.href);
    if (href !== `${window.location.pathname}${window.location.search}${window.location.hash}`) {
      window.history.replaceState(window.history.state, "", href);
    }
  }, []);

  // Cancels the "save after sign-in" requested from this reading, if any.
  const cancelPendingSave = useRef<(() => void) | null>(null);

  const saving = useRef(false);
  const saveReading = useCallback(async () => {
    if (saving.current) return;
    saving.current = true;
    setSaveState("saving");
    const body = saveRequest();
    try {
      const res = await fetch("/api/readings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      if (res.status === 401) {
        // The session is gone, so trying again can't work: ask to sign in, then save.
        await expireSession().catch(() => {});
        setSaveState("idle");
        signInAgain.current();
        return;
      }
      if (!res.ok) {
        const refused = await refusal(res);
        if (refused) {
          setSaveState(refused);
          return;
        }
        throw new Error();
      }
      setSaveState("saved");
      // Tell another tab showing this kept reading (the one that asked for an
      // email sign-up) that it is saved, so it doesn't offer a second save.
      const local = browserLocalStorage();
      if (local) for (const nonce of keptNonces.current) markPendingReadingSaved(local, nonce);
      forgetKept();
    } catch {
      // A kept copy stays, so a reload still shows this reading.
      setSaveState("error");
    } finally {
      saving.current = false;
    }
  }, [saveRequest, forgetKept, expireSession]);

  // Back from a sign-in that left the page: the page restored this reading, so
  // finish the save the reader asked for, at most once, and only for the
  // account it is meant for. Otherwise it is only shown, and Save to journal
  // works as usual.
  const decision = autoSaveDecision(resume, { isLoading: isLoadingAuth, userId: user?.id ?? null });
  const resumeHandled = useRef(false);
  useEffect(() => {
    if (decision === "wait" || resumeHandled.current) return;
    resumeHandled.current = true;
    if (decision !== "save" || !resume) return;
    // Marked before the request, so a reload or another tab never saves it again.
    for (const storage of pendingReadingStores()) markPendingReadingAttempted(storage, resume.nonce);
    // Starts a request in response to the auth state settling (an external
    // system), which is what effects are for.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    void saveReading();
  }, [decision, resume, saveReading]);

  // Saved in another tab (the email confirmation link's): show it as saved
  // here too. The `storage` event covers an open tab; the visibility check
  // covers a tab the browser had suspended.
  useEffect(() => {
    const markSaved = (key: string | null, value: string | null) => {
      if (!savedElsewhere(key, value, keptNonces.current)) return;
      cancelPendingSave.current?.();
      focusSavedRef.current = false;
      keptNonces.current.clear();
      setSaveState("saved");
    };
    const onStorage = (e: StorageEvent) => markSaved(e.key, e.newValue);
    const onVisible = () => {
      const local = browserLocalStorage();
      if (document.visibilityState === "visible" && local) {
        markSaved(SAVED_READING_KEY, lastSavedPendingReading(local));
      }
    };
    window.addEventListener("storage", onStorage);
    document.addEventListener("visibilitychange", onVisible);
    return () => {
      window.removeEventListener("storage", onStorage);
      document.removeEventListener("visibilitychange", onVisible);
    };
  }, []);

  // The pending "save after sign-in" belongs to this reading: drop it when the
  // reading goes away (new reading, leaving the page).
  useEffect(() => () => cancelPendingSave.current?.(), []);

  // Save to journal is replaced by the saved message: move focus there instead
  // of letting it drop to the page, unless the reader has moved on meanwhile.
  useEffect(() => {
    if (saveState !== "saved" || !focusSavedRef.current) return;
    focusSavedRef.current = false;
    const active = document.activeElement;
    if (active === null || active === document.body) savedRef.current?.focus();
  }, [saveState]);

  function save() {
    focusSavedRef.current = true;
    if (user) {
      void saveReading();
      return;
    }
    signInToSave();
  }

  /** Opens the sign-in window; the reading is saved once the reader is in. */
  function signInToSave(view?: "signin") {
    cancelPendingSave.current?.();
    cancelPendingSave.current = openAuthModal(saveReading, {
      view,
      // Sign-in that leaves the page (Google, Apple, or the email confirmation link,
      // which opens in a new tab): keep the reading to save it on return, and
      // come back through a URL carrying the one-time code that unlocks it.
      keepForReturn: (via) => {
        const storage = via === "oauth" ? browserSessionStorage() : browserLocalStorage();
        const nonce = createNonce();
        const stored =
          storage &&
          storePendingReading(storage, saveRequest(), {
            now: Date.now(),
            nonce,
            ttlMs: via === "oauth" ? OAUTH_PENDING_TTL_MS : EMAIL_PENDING_TTL_MS,
            // Google or Apple: whoever comes back signed in. Email: only the new account, once known.
            anyUser: via === "oauth",
          });
        if (!storage || !stored) return;
        keptNonces.current.add(nonce);
        return {
          returnTo: resumePath(window.location.pathname, nonce),
          bindTo: (userId) => bindPendingReading(storage, nonce, userId),
          discard: () => {
            clearPendingReading(storage, nonce);
            keptNonces.current.delete(nonce);
          },
        };
      },
    });
  }

  useEffect(() => {
    signInAgain.current = () => signInToSave("signin");
  });

  // An unsaved reading lives only in this page, unless a copy was kept.
  const isUnsaved = useCallback(() => keptNonces.current.size === 0, []);
  useLeaveWarning(saveState !== "saved", isUnsaved, t.readingDisplay.leaveWarning);

  /**
   * Whether to go on to a new reading: asks first unless it is saved or being
   * saved. Unlike following a link, a new reading also forgets any copy kept
   * for a sign-in (abandon), so a kept copy doesn't spare the question.
   */
  function confirmAbandon(): boolean {
    if (saveState === "saved" || saveState === "saving") return true;
    return window.confirm(t.readingDisplay.newReadingWarning);
  }

  /** Drops the pending save and any kept copy of this reading: a new reading starts, or the reader leaves. */
  function abandon() {
    cancelPendingSave.current?.();
    forgetKept();
  }

  return { saveState, savedRef, save, confirmAbandon, abandon };
}
