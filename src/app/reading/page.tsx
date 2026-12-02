"use client";

import { useEffect } from "react";
import { useReading } from "@/hooks/useReading";
import { useLanguage } from "@/contexts/LanguageContext";
import { IntentionGate } from "@/components/intention/IntentionGate";
import { CardSpread } from "@/components/cards/CardSpread";
import { ReadingDisplay } from "@/components/reading/ReadingDisplay";
import { ReadingLoader } from "@/components/ui/ReadingLoader";
import { Button } from "@/components/ui/Button";
import { BUSY_ERROR } from "@/lib/api";

export default function ReadingPage() {
  const { language, t } = useLanguage();
  const {
    phase,
    drawnCards,
    reading,
    intention,
    error,
    suggestedQuestions,
    beginIntention,
    commitIntention,
    requestSuggestions,
    pickSuggestion,
    proceedBlind,
    proceedQuick,
    submitReading,
    reset,
  } = useReading(language);

  // Skip idle — go straight to intention selection
  useEffect(() => {
    beginIntention();
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (phase === "loading" || phase === "result") {
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  }, [phase]);

  const isCentered = phase !== "result";

  return (
    <main className={`flex flex-1 flex-col items-center px-6 py-8 ${isCentered ? "justify-center" : ""}`}>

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
        <ReadingDisplay reading={reading} drawnCards={drawnCards} intention={intention} onReset={reset} />
      )}

      {/* ── Phase: error ────────────────────────────────────────────────── */}
      {phase === "error" && (
        <div className="flex flex-col items-center gap-6 text-center max-w-sm">
          <p className="font-sans text-arcana-mist text-sm">
            {error === BUSY_ERROR ? t.reading.busyMessage : t.reading.errorMessage}
          </p>
          {error && error !== BUSY_ERROR && (
            <code className="font-mono text-xs text-red-400/80 border border-red-500/20 rounded px-3 py-2 bg-red-500/5 max-w-full overflow-auto">
              {error}
            </code>
          )}
          <Button variant="ghost" onClick={reset}>{t.reading.tryAgain}</Button>
        </div>
      )}
    </main>
  );
}
