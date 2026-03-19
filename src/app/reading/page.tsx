"use client";

import { useEffect } from "react";
import { useReading } from "@/hooks/useReading";
import { useLanguage } from "@/contexts/LanguageContext";
import { CardDeck } from "@/components/cards/CardDeck";
import { CardSpread } from "@/components/cards/CardSpread";
import { ReadingDisplay } from "@/components/reading/ReadingDisplay";
import { ReadingLoader } from "@/components/ui/ReadingLoader";
import { Button } from "@/components/ui/Button";

export default function ReadingPage() {
  const { language, t } = useLanguage();
  const { phase, drawnCards, reading, error, startDraw, submitReading, reset } =
    useReading(language);

  useEffect(() => {
    if (phase === "loading" || phase === "result") {
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  }, [phase]);

  return (
    <main className={`flex flex-1 flex-col items-center px-6 py-16 min-h-screen ${phase === "result" ? "" : "justify-center"}`}>

      {phase === "idle" && (
        <div className="flex flex-col items-center gap-4 text-center mb-10">
          <h2 className="font-serif text-4xl text-arcana-parchment">{t.reading.title}</h2>
          <p className="font-sans text-arcana-mist text-sm max-w-xs">{t.reading.spreadSubtitle}</p>
        </div>
      )}

      {phase === "idle" && <CardDeck onDraw={startDraw} />}

      {phase === "drawing" && (
        <CardSpread cards={drawnCards} onConfirm={submitReading} />
      )}

      {phase === "loading" && <ReadingLoader />}

      {phase === "result" && reading && (
        <ReadingDisplay reading={reading} drawnCards={drawnCards} onReset={reset} />
      )}

      {phase === "error" && (
        <div className="flex flex-col items-center gap-6 text-center max-w-sm">
          <p className="font-sans text-arcana-mist text-sm">{t.reading.errorMessage}</p>
          {error && (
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
