"use client";

import { Suspense, useEffect, useRef } from "react";
import { useReading } from "@/hooks/useReading";
import { useLanguage } from "@/contexts/LanguageContext";
import { IntentionGate } from "@/components/intention/IntentionGate";
import { CardSpread } from "@/components/cards/CardSpread";
import { ReadingFlow } from "@/components/reading/ReadingFlow";
import { ReadingLoader } from "@/components/ui/ReadingLoader";
import { Button } from "@josefinaestevez/ui";
import { AuthErrorNotice } from "@/components/auth/AuthErrorNotice";
import { pendingReadingStores, resumeNonce, resumeReading, withoutResumeParam } from "@/lib/pending-reading";
import { READING_TYPE_PARAM, SPREADS, readingTypeFromSearch, withoutReadingTypeParam } from "@/lib/spreads";
import { staleSteps } from "@/hooks/useStepHistory";

export default function ReadingPage() {
  const { language, t } = useLanguage();
  const {
    phase,
    drawnCards,
    reading,
    intention,
    readingType,
    error,
    resume,
    beginIntention,
    draw,
    submitReading,
    retry,
    restore,
    reset,
  } = useReading(language);

  // Back from a sign-in that left the page (Google, Apple, or an email confirmation
  // link) with a reading to save: show it again. The `?resume=` code stays in
  // the address bar until it is saved or the reader starts a new reading, so a
  // reload shows it again. Otherwise skip idle and go straight to intention
  // selection. The ref keeps a second run (React Strict Mode in development)
  // from repeating this.
  const started = useRef(false);
  useEffect(() => {
    if (started.current) return;
    started.current = true;
    // The page opened on a step of a reading it no longer shows (a reload, or
    // Back into a reading left by a link): drop those entries, so Back leaves
    // the page in one press (#256).
    const stale = staleSteps(window.history.state);
    if (stale > 0) window.history.go(-stale);
    const { search } = window.location;
    // `?type=` (a lesson's "Try it" link) is used once and dropped, whatever
    // its value, so a reload or a new reading opens the menu. A null state lets
    // the router see the new URL (see Next's "Native History API").
    const type = readingTypeFromSearch(search);
    if (new URLSearchParams(search).has(READING_TYPE_PARAM)) {
      window.history.replaceState(null, "", withoutReadingTypeParam(window.location.href));
    }
    const resumed = resumeReading(pendingReadingStores(), search, Date.now());
    if (resumed) {
      restore(resumed.pending, resumed.resume);
      return;
    }
    if (resumeNonce(search)) {
      // Nothing kept for this code: drop it from the address bar.
      window.history.replaceState(null, "", withoutResumeParam(window.location.href));
    }
    // A daily card has no question step: draw it, as the menu does.
    if (type && !SPREADS[type].asksQuestion) {
      draw(type, null);
      return;
    }
    // Another type opens its question step; none opens the menu.
    beginIntention(type ?? undefined);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Several cards are turned over one at a time while the reading is written,
  // so ask for it as soon as they are drawn. A single card is turned over
  // first, and asked for with "Get my reading".
  const stepByStep = drawnCards.length > 1;
  useEffect(() => {
    if (phase === "drawing" && stepByStep) void submitReading();
  }, [phase, stepByStep, submitReading]);

  useEffect(() => {
    if (phase === "loading" || phase === "result") {
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  }, [phase]);

  // The loader that had focus is gone when an error replaces it: put focus on
  // the retry button (unless the reader has moved focus elsewhere) so keyboard
  // users do not land back at the top of the page.
  const retryRef = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    if (phase !== "error") return;
    const active = document.activeElement;
    if (active === null || active === document.body) retryRef.current?.focus();
  }, [phase]);

  const errorMessages = {
    busy: t.reading.busyMessage,
    limit: t.reading.limitMessage,
    timeout: t.reading.timeoutMessage,
    failed: t.reading.errorMessage,
  };

  // From the draw on, a reading of several cards shows its opening.
  const showsFlow = phase === "result" || (stepByStep && (phase === "drawing" || phase === "loading"));
  const isCentered = !showsFlow;
  // The intention menu and the reading have a visible h1. The other steps have
  // no visible heading, so they get a visually hidden one.
  const needsHiddenHeading = !showsFlow && (phase === "drawing" || phase === "loading" || phase === "error");

  return (
    <main className={`flex flex-1 flex-col items-center px-6 py-8 ${isCentered ? "justify-center" : ""}`}>
      {needsHiddenHeading && <h1 className="sr-only">{t.reading.title}</h1>}

      {/* A failed sign-in comes back here when a reading was kept for it.
          useSearchParams needs a Suspense boundary to keep the page prerenderable. */}
      <Suspense fallback={null}>
        <AuthErrorNotice />
      </Suspense>

      {/* ── Phase: idle + intention ───────────────────────────────────── */}
      {(phase === "idle" || phase === "intention") && (
        <IntentionGate
          key={phase === "intention" ? (readingType ?? "menu") : "idle"}
          onDraw={draw}
          initialType={phase === "intention" ? readingType : null}
        />
      )}

      {/* ── Phase: drawing ──────────────────────────────────────────────── */}
      {phase === "drawing" && !stepByStep && <CardSpread cards={drawnCards} onConfirm={submitReading} />}

      {/* ── Phase: loading ──────────────────────────────────────────────── */}
      {phase === "loading" && !stepByStep && <ReadingLoader cardCount={drawnCards.length} />}

      {/* ── Phase: result (and, for several cards, the draw and loading) ── */}
      {showsFlow && (
        <ReadingFlow
          reading={phase === "result" ? reading : null}
          drawnCards={drawnCards}
          readingType={readingType}
          intention={intention}
          resume={resume}
          onReset={reset}
        />
      )}

      {/* ── Phase: error ────────────────────────────────────────────────── */}
      {phase === "error" && (
        <div className="flex flex-col items-center gap-6 text-center max-w-sm">
          <p role="alert" className="font-text text-text-secondary text-sm">
            {errorMessages[error ?? "failed"]}
          </p>
          <Button ref={retryRef} variant="primary" onClick={retry}>
            {t.reading.tryAgain}
          </Button>
          {drawnCards.length > 0 && (
            <Button variant="ghost" onClick={reset}>
              {t.readingDisplay.newReading}
            </Button>
          )}
        </div>
      )}
    </main>
  );
}
