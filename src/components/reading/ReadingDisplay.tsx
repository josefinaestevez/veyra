"use client";

import { useState, useCallback, useEffect, useRef } from "react";
import Image from "next/image";
import { DrawnCard, ReadingResponse, ResumedSave, SaveReadingRequest } from "@/types";
import { ReflectionQuestions } from "./ReflectionQuestions";
import { LongInterpretations } from "./LongInterpretations";
import { paragraphs } from "@/lib/reading-text";
import { Button, Card } from "@josefinaestevez/ui";
import { useLanguage } from "@/contexts/LanguageContext";
import { cardName } from "@/lib/cards";
import { useAuth } from "@/contexts/AuthContext";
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

interface ReadingDisplayProps {
  reading: ReadingResponse;
  drawnCards: DrawnCard[];
  intention: string | null;
  /** Restored after a sign-in that left the page, with a save pending. */
  resume?: ResumedSave | null;
  onReset: () => void;
}

type SaveState = "idle" | "saving" | "saved" | "error";

export function ReadingDisplay({ reading, drawnCards, intention, resume = null, onReset }: ReadingDisplayProps) {
  const { t, language } = useLanguage();
  const { user, isLoadingAuth, openAuthModal } = useAuth();
  const { interpretations } = reading;
  const [saveState, setSaveState] = useState<SaveState>("idle");
  const savedRef = useRef<HTMLParagraphElement>(null);
  // Set when the reader pressed Save to journal (directly or through the
  // sign-in window), so the saved message can take focus from the removed
  // button. Not set for the automatic save after Google sign-in.
  const focusSavedRef = useRef(false);
  const spreadGrid = `grid gap-8 ${drawnCards.length === 1 ? "max-w-sm mx-auto" : "grid-cols-1 md:grid-cols-3"}`;

  const saveRequest = useCallback(
    (): SaveReadingRequest => ({
      cardIds: drawnCards.map(({ card }) => card.id),
      intention,
      reading,
    }),
    [intention, drawnCards, reading],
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
      if (!res.ok) throw new Error();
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
  }, [saveRequest, forgetKept]);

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

  function handleReset() {
    cancelPendingSave.current?.();
    forgetKept();
    onReset();
  }

  // Save to journal is replaced by the saved message: move focus there instead
  // of letting it drop to the page, unless the reader has moved on meanwhile.
  useEffect(() => {
    if (saveState !== "saved" || !focusSavedRef.current) return;
    focusSavedRef.current = false;
    const active = document.activeElement;
    if (active === null || active === document.body) savedRef.current?.focus();
  }, [saveState]);

  function handleSave() {
    focusSavedRef.current = true;
    if (user) {
      void saveReading();
      return;
    }
    cancelPendingSave.current?.();
    cancelPendingSave.current = openAuthModal(saveReading, {
      // Sign-in that leaves the page (Google, or the email confirmation link,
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
            // Google: whoever comes back signed in. Email: only the new account, once known.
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

  return (
    <article className="w-full max-w-6xl mx-auto px-4 py-10 space-y-14">
      {/* Title + summary */}
      <header className="text-center space-y-4 max-w-2xl mx-auto">
        <p className="font-sans text-arcana-muted text-xs uppercase tracking-widest">{t.readingDisplay.tagline}</p>
        <h1 className="font-serif text-4xl text-arcana-parchment">{reading.title}</h1>
        <p className="font-sans text-arcana-accent text-base leading-relaxed">{reading.summary}</p>
      </header>

      {/* Card interpretations — 1 column centered for single card, 3-column grid for full spread */}
      <section className={spreadGrid}>
        {drawnCards.map((drawnCard, i) => (
          <Card key={drawnCard.card.id} variant="muted" className="flex flex-col items-center gap-4">
            <div className="relative h-48 w-32 rounded-lg overflow-hidden shrink-0">
              <Image
                src={drawnCard.card.imageUrl}
                alt={cardName(drawnCard.card, language)}
                fill
                sizes="128px"
                className="object-contain"
              />
            </div>

            <div className="text-center space-y-1">
              <p className="font-sans text-xs uppercase tracking-widest text-arcana-accent">
                {reading.position_labels[i] ?? drawnCard.position}
              </p>
              <p className="font-serif text-arcana-parchment text-lg font-bold">{cardName(drawnCard.card, language)}</p>
            </div>

            {interpretations[i] && (
              <div className="space-y-2 text-center">
                {paragraphs(interpretations[i].short).map((para, j) => (
                  <p key={j} className="font-sans text-arcana-parchment/70 text-sm leading-relaxed">
                    {para}
                  </p>
                ))}
              </div>
            )}
          </Card>
        ))}
      </section>

      {/* Single expand toggle for all interpretations */}
      <LongInterpretations drawnCards={drawnCards} interpretations={interpretations} gridClassName={spreadGrid} />

      {/* Reflection + Actions */}
      <section className="grid grid-cols-1 md:grid-cols-2 gap-10 max-w-4xl mx-auto">
        <ReflectionQuestions questions={reading.reflection_questions} />

        <div className="space-y-3">
          <h2 className="font-serif text-arcana-accent text-lg">{t.readingDisplay.actionsTitle}</h2>
          <ol className="space-y-3">
            {reading.actions.map((action, i) => (
              <li key={i} className="flex gap-3 items-start">
                <span className="font-sans text-arcana-accent text-sm mt-0.5 shrink-0">{i + 1}.</span>
                <p className="font-sans text-arcana-parchment/80 text-sm leading-relaxed">{action}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* Closing */}
      <footer className="text-center border-t border-arcana-accent/20 pt-8 space-y-6">
        <p className="font-serif text-arcana-mist text-base italic">&ldquo;{reading.closing}&rdquo;</p>

        <div className="flex flex-col items-center gap-3">
          {saveState === "error" && (
            <p role="alert" className="font-sans text-arcana-mist text-sm">
              {t.readingDisplay.saveError}
            </p>
          )}
          {saveState !== "saved" && (
            <Button variant="primary" onClick={handleSave} isLoading={saveState === "saving"}>
              {saveState === "error" ? t.readingDisplay.saveRetry : t.readingDisplay.saveToJournal}
            </Button>
          )}
          {saveState === "saved" && (
            <p ref={savedRef} tabIndex={-1} className="font-sans text-arcana-accent text-sm outline-none">
              {t.readingDisplay.savedToJournal}
            </p>
          )}
          <Button variant="ghost" onClick={handleReset}>
            {t.readingDisplay.newReading}
          </Button>
        </div>
      </footer>
    </article>
  );
}
