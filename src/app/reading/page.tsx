"use client";

import { useEffect, useRef } from "react";
import { useReading } from "@/hooks/useReading";
import { useLanguage } from "@/contexts/LanguageContext";
import { IntentionGate } from "@/components/intention/IntentionGate";
import { CardSpread } from "@/components/cards/CardSpread";
import { ReadingDisplay } from "@/components/reading/ReadingDisplay";
import { ReadingLoader } from "@/components/ui/ReadingLoader";
import { Button } from "@josefinaestevez/ui";
import { BUSY_ERROR, TIMEOUT_ERROR } from "@/lib/api";
import {
  RESUME_PARAM,
  browserSessionStorage,
  clearPendingReading,
  resumeNonce,
  takePendingReading,
} from "@/lib/pending-reading";

export default function ReadingPage() {
  const { language, t } = useLanguage();
  const {
    phase,
    drawnCards,
    reading,
    intention,
    error,
    suggestedQuestions,
    restored,
    beginIntention,
    commitIntention,
    requestSuggestions,
    pickSuggestion,
    proceedBlind,
    proceedQuick,
    submitReading,
    retry,
    restore,
    reset,
  } = useReading(language);

  // Back from Google sign-in with a reading to save: show it again. Otherwise
  // skip idle and go straight to intention selection. The ref keeps a second
  // run (React Strict Mode in development) from undoing the restore, since the
  // stored reading is removed when it is taken.
  const started = useRef(false);
  useEffect(() => {
    if (started.current) return;
    started.current = true;
    const nonce = resumeNonce(window.location.search);
    if (nonce) {
      // Drop the one-time nonce from the address bar.
      const url = new URL(window.location.href);
      url.searchParams.delete(RESUME_PARAM);
      window.history.replaceState(window.history.state, "", url);
    }
    const storage = browserSessionStorage();
    const pending = storage && takePendingReading(storage, Date.now(), nonce);
    if (pending) {
      restore(pending);
    } else {
      beginIntention();
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const startOver = () => {
    const storage = browserSessionStorage();
    if (storage) clearPendingReading(storage);
    reset();
  };

  useEffect(() => {
    if (phase === "loading" || phase === "result") {
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  }, [phase]);

  const isCentered = phase !== "result";
  // The intention menu and the result have a visible h1. The other steps have
  // no visible heading, so they get a visually hidden one.
  const needsHiddenHeading = phase === "drawing" || phase === "loading" || phase === "error";

  return (
    <main className={`flex flex-1 flex-col items-center px-6 py-8 ${isCentered ? "justify-center" : ""}`}>
      {needsHiddenHeading && <h1 className="sr-only">{t.reading.title}</h1>}

      {/* ── Phase: idle + intention + suggesting ────────────────────────── */}
      {(phase === "idle" || phase === "intention" || phase === "suggesting") && (
        <IntentionGate
          suggestedQuestions={suggestedQuestions}
          isSuggesting={phase === "suggesting"}
          onCommitIntention={commitIntention}
          onRequestSuggestions={requestSuggestions}
          onPickSuggestion={pickSuggestion}
          onProceedBlind={proceedBlind}
          onProceedQuick={proceedQuick}
        />
      )}

      {/* ── Phase: drawing ──────────────────────────────────────────────── */}
      {phase === "drawing" && (
        <CardSpread cards={drawnCards} onConfirm={submitReading} />
      )}

      {/* ── Phase: loading ──────────────────────────────────────────────── */}
      {phase === "loading" && <ReadingLoader />}

      {/* ── Phase: result ───────────────────────────────────────────────── */}
      {phase === "result" && reading && (
        <ReadingDisplay
          reading={reading}
          drawnCards={drawnCards}
          intention={intention}
          saveOnSignIn={restored}
          onReset={startOver}
        />
      )}

      {/* ── Phase: error ────────────────────────────────────────────────── */}
      {phase === "error" && (
        <div className="flex flex-col items-center gap-6 text-center max-w-sm">
          <p className="font-sans text-arcana-mist text-sm">
            {error === BUSY_ERROR
              ? t.reading.busyMessage
              : error === TIMEOUT_ERROR
                ? t.reading.timeoutMessage
                : t.reading.errorMessage}
          </p>
          <Button variant="primary" onClick={retry}>{t.reading.tryAgain}</Button>
          {drawnCards.length > 0 && (
            <Button variant="ghost" onClick={startOver}>{t.readingDisplay.newReading}</Button>
          )}
        </div>
      )}
    </main>
  );
}
