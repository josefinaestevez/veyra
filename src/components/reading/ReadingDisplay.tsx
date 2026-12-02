"use client";

import { useState, useCallback } from "react";
import Image from "next/image";
import { DrawnCard, ReadingResponse, SaveReadingRequest } from "@/types";
import { ReflectionQuestions } from "./ReflectionQuestions";
import { Button } from "@/components/ui/Button";
import { useLanguage } from "@/contexts/LanguageContext";
import { useAuth } from "@/contexts/AuthContext";

interface ReadingDisplayProps {
  reading: ReadingResponse;
  drawnCards: DrawnCard[];
  intention: string | null;
  onReset: () => void;
}

type SaveState = "idle" | "saving" | "saved" | "error";

export function ReadingDisplay({ reading, drawnCards, intention, onReset }: ReadingDisplayProps) {
  const { t } = useLanguage();
  const { user, openAuthModal } = useAuth();
  const { interpretations } = reading;
  const [deepened, setDeepened] = useState(false);
  const [saveState, setSaveState] = useState<SaveState>("idle");

  const saveReading = useCallback(async () => {
    setSaveState("saving");
    const body: SaveReadingRequest = {
      cardIds: drawnCards.map(({ card }) => card.id),
      intention,
      reading,
    };
    try {
      const res = await fetch("/api/readings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      if (!res.ok) throw new Error();
      setSaveState("saved");
    } catch {
      setSaveState("error");
    }
  }, [intention, drawnCards, reading]);

  function handleSave() {
    if (user) {
      saveReading();
    } else {
      openAuthModal(saveReading);
    }
  }

  return (
    <article className="w-full max-w-6xl mx-auto px-4 py-10 space-y-14">

      {/* Title + summary */}
      <header className="text-center space-y-4 max-w-2xl mx-auto">
        <p className="font-sans text-arcana-mist/40 text-xs uppercase tracking-widest">{t.readingDisplay.tagline}</p>
        <h1 className="font-serif text-4xl text-arcana-parchment">{reading.title}</h1>
        <p className="font-sans text-arcana-gold/80 text-base leading-relaxed">{reading.summary}</p>
      </header>

      {/* Card interpretations — 1 column centered for single card, 3-column grid for full spread */}
      <section className={`grid gap-8 ${drawnCards.length === 1 ? "max-w-sm mx-auto" : "grid-cols-1 md:grid-cols-3"}`}>
        {drawnCards.map((drawnCard, i) => (
          <div
            key={drawnCard.card.id}
            className="flex flex-col items-center gap-4 border border-arcana-gold/10 rounded-xl p-6 bg-white/[0.02]"
          >
            <div className="relative h-48 w-32 rounded-lg overflow-hidden shrink-0">
              <Image
                src={drawnCard.card.imageUrl}
                alt={drawnCard.card.name}
                fill
                className="object-contain"
              />
            </div>

            <div className="text-center space-y-1">
              <p className="font-sans text-xs uppercase tracking-widest text-arcana-gold/60">
                {reading.position_labels[i] ?? drawnCard.position}
              </p>
              <p className="font-serif text-arcana-parchment text-lg font-bold">
                {drawnCard.card.name}
              </p>
            </div>

            {interpretations[i] && (
              <div className="space-y-2 text-center">
                {interpretations[i].short.split("\n").filter(Boolean).map((para, j) => (
                  <p key={j} className="font-sans text-arcana-parchment/70 text-sm leading-relaxed">
                    {para}
                  </p>
                ))}
              </div>
            )}
            {deepened && interpretations[i] && (
              <div className="space-y-2 text-center border-t border-arcana-gold/10 pt-4 mt-1">
                {interpretations[i].long.split("\n").filter(Boolean).map((para, j) => (
                  <p key={j} className="font-sans text-arcana-parchment/60 text-sm leading-relaxed">
                    {para}
                  </p>
                ))}
              </div>
            )}
          </div>
        ))}
      </section>

      {/* Single expand toggle for all interpretations */}
      <div className="flex justify-center -mt-4">
        <button
          onClick={() => setDeepened((d) => !d)}
          className={`font-sans text-xs uppercase tracking-widest px-5 py-2 rounded-full border transition-all ${
            deepened
              ? "border-arcana-gold/50 text-arcana-gold bg-arcana-gold/10"
              : "border-arcana-gold/20 text-arcana-mist/70 hover:border-arcana-gold/40 hover:text-arcana-mist"
          }`}
        >
          {deepened ? t.expandable.less : t.expandable.more}
        </button>
      </div>

      {/* Reflection + Actions */}
      <section className="grid grid-cols-1 md:grid-cols-2 gap-10 max-w-4xl mx-auto">
        <ReflectionQuestions questions={reading.reflection_questions} />

        <div className="space-y-3">
          <h3 className="font-serif text-arcana-gold text-lg">{t.readingDisplay.actionsTitle}</h3>
          <ol className="space-y-3">
            {reading.actions.map((action, i) => (
              <li key={i} className="flex gap-3 items-start">
                <span className="font-sans text-arcana-gold/60 text-sm mt-0.5 shrink-0">{i + 1}.</span>
                <p className="font-sans text-arcana-parchment/80 text-sm leading-relaxed">{action}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* Closing */}
      <footer className="text-center border-t border-arcana-gold/20 pt-8 space-y-6">
        <p className="font-serif text-arcana-mist text-base italic">
          &ldquo;{reading.closing}&rdquo;
        </p>

        <div className="flex flex-col items-center gap-3">
          {saveState !== "saved" && (
            <Button
              variant="primary"
              onClick={handleSave}
              isLoading={saveState === "saving"}
              disabled={saveState === "saving"}
            >
              {saveState === "error" ? "Try again" : "Save to journal"}
            </Button>
          )}
          {saveState === "saved" && (
            <p className="font-sans text-arcana-gold/80 text-sm">
              ✦ Saved to your journal
            </p>
          )}
          <Button variant="ghost" onClick={onReset}>{t.readingDisplay.newReading}</Button>
        </div>
      </footer>
    </article>
  );
}
