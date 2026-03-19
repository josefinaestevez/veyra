"use client";

import Link from "next/link";
import { useReading } from "@/hooks/useReading";
import { CardDeck } from "@/components/cards/CardDeck";
import { CardSpread } from "@/components/cards/CardSpread";
import { ReadingDisplay } from "@/components/reading/ReadingDisplay";
import { Spinner } from "@/components/ui/Spinner";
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

  return (
    <main className="flex flex-1 flex-col items-center justify-center min-h-screen px-6 py-16">
      {/* Back link — visible in idle phase only */}
      {phase === "idle" && (
        <div className="absolute top-6 left-6">
          <Link
            href="/"
            className="font-sans text-arcana-mist/60 text-sm hover:text-arcana-mist transition-colors"
          >
            ← Back
          </Link>
        </div>
      )}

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
      {phase === "loading" && (
        <div className="flex flex-col items-center gap-4 text-arcana-mist">
          <Spinner size={36} />
          <p className="font-sans text-sm">Interpreting your cards&hellip;</p>
        </div>
      )}

      {/* ── Phase: result ───────────────────────────────────────────────── */}
      {phase === "result" && reading && (
        <ReadingDisplay reading={reading} onReset={reset} />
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
