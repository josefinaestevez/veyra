"use client";

import { useEffect } from "react";
import { useReading } from "@/hooks/useReading";
import { CardDeck } from "@/components/cards/CardDeck";
import { CardSpread } from "@/components/cards/CardSpread";
import { ReadingDisplay } from "@/components/reading/ReadingDisplay";
import { ReadingLoader } from "@/components/ui/ReadingLoader";
import { Button } from "@/components/ui/Button";

/**
 * Reading page — orchestrates the full 3-card flow.
 * All business logic lives in useReading; this component is a pure dispatcher.
 *
 * Phase transitions:
 *   idle → drawing (startDraw)
 *   drawing → loading (submitReading)
 *   loading → result | error
 *   any → idle (reset)
 */
export default function ReadingPage() {
  const { phase, drawnCards, reading, error, startDraw, submitReading, reset } =
    useReading();

  // Scroll to top when entering loading or result phase
  useEffect(() => {
    if (phase === "loading" || phase === "result") {
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  }, [phase]);

  return (
    <main className={`flex flex-1 flex-col items-center px-6 py-16 min-h-screen ${phase === "result" ? "" : "justify-center"}`}>

      {phase === "idle" && (
        <div className="flex flex-col items-center gap-4 text-center mb-10">
          <h2 className="font-serif text-4xl text-arcana-parchment">
            Your Reading
          </h2>
          <p className="font-sans text-arcana-mist text-sm max-w-xs">
            A 3-card spread: Past · Present · Future
          </p>
        </div>
      )}

      {/* ── Phase: idle ─────────────────────────────────────────────────── */}
      {phase === "idle" && <CardDeck onDraw={startDraw} />}

      {/* ── Phase: drawing ──────────────────────────────────────────────── */}
      {phase === "drawing" && (
        <CardSpread cards={drawnCards} onConfirm={submitReading} />
      )}

      {/* ── Phase: loading ──────────────────────────────────────────────── */}
      {phase === "loading" && <ReadingLoader />}

      {/* ── Phase: result ───────────────────────────────────────────────── */}
      {phase === "result" && reading && (
        <ReadingDisplay reading={reading} drawnCards={drawnCards} onReset={reset} />
      )}

      {/* ── Phase: error ────────────────────────────────────────────────── */}
      {phase === "error" && (
        <div className="flex flex-col items-center gap-6 text-center max-w-sm">
          <p className="font-sans text-arcana-mist text-sm">
            Something went wrong while fetching your reading.
          </p>
          {error && (
            <code className="font-mono text-xs text-red-400/80 border border-red-500/20 rounded px-3 py-2 bg-red-500/5 max-w-full overflow-auto">
              {error}
            </code>
          )}
          <Button variant="ghost" onClick={reset}>
            Try Again
          </Button>
        </div>
      )}
    </main>
  );
}
