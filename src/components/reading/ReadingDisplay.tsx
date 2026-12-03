"use client";

import { useState, useCallback } from "react";
import Image from "next/image";
import { DrawnCard, ReadingResponse, SaveReadingRequest } from "@/types";
import { ReflectionQuestions } from "./ReflectionQuestions";
import { Button, Card, Disclosure } from "@josefinaestevez/ui";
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
  const [saveState, setSaveState] = useState<SaveState>("idle");
  const spreadGrid = `grid gap-8 ${drawnCards.length === 1 ? "max-w-sm mx-auto" : "grid-cols-1 md:grid-cols-3"}`;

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
        <p className="font-sans text-arcana-accent/80 text-base leading-relaxed">{reading.summary}</p>
      </header>

      {/* Card interpretations — 1 column centered for single card, 3-column grid for full spread */}
      <section className={spreadGrid}>
        {drawnCards.map((drawnCard, i) => (
          <Card
            key={drawnCard.card.id}
            variant="muted"
            className="flex flex-col items-center gap-4"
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
              <p className="font-sans text-xs uppercase tracking-widest text-arcana-accent/60">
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
          </Card>
        ))}
      </section>

      {/* Single expand toggle for all interpretations */}
      <Disclosure
        className="group -mt-4 [&>summary]:mx-auto [&>summary]:w-fit [&>summary]:px-5 [&>summary]:py-2"
        summary={
          <>
            <span className="group-open:hidden">{t.expandable.more}</span>
            <span className="hidden group-open:inline">{t.expandable.less}</span>
          </>
        }
      >
        <div className={spreadGrid}>
          {drawnCards.map(({ card }, i) => interpretations[i] && (
            <Card key={card.id} variant="muted" title={card.name} headingLevel={2} className="space-y-2 text-center">
              {interpretations[i].long.split("\n").filter(Boolean).map((para, j) => (
                <p key={j} className="text-arcana-parchment/70">{para}</p>
              ))}
            </Card>
          ))}
        </div>
      </Disclosure>

      {/* Reflection + Actions */}
      <section className="grid grid-cols-1 md:grid-cols-2 gap-10 max-w-4xl mx-auto">
        <ReflectionQuestions questions={reading.reflection_questions} />

        <div className="space-y-3">
          <h3 className="font-serif text-arcana-accent text-lg">{t.readingDisplay.actionsTitle}</h3>
          <ol className="space-y-3">
            {reading.actions.map((action, i) => (
              <li key={i} className="flex gap-3 items-start">
                <span className="font-sans text-arcana-accent/60 text-sm mt-0.5 shrink-0">{i + 1}.</span>
                <p className="font-sans text-arcana-parchment/80 text-sm leading-relaxed">{action}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* Closing */}
      <footer className="text-center border-t border-arcana-accent/20 pt-8 space-y-6">
        <p className="font-serif text-arcana-mist text-base italic">
          &ldquo;{reading.closing}&rdquo;
        </p>

        <div className="flex flex-col items-center gap-3">
          {saveState !== "saved" && (
            <Button
              variant="primary"
              onClick={handleSave}
              isLoading={saveState === "saving"}
            >
              {saveState === "error" ? "Try again" : "Save to journal"}
            </Button>
          )}
          {saveState === "saved" && (
            <p className="font-sans text-arcana-accent/80 text-sm">
              ✦ Saved to your journal
            </p>
          )}
          <Button variant="ghost" onClick={onReset}>{t.readingDisplay.newReading}</Button>
        </div>
      </footer>
    </article>
  );
}
