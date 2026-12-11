"use client";

import Image from "next/image";
import { DrawnCard, ReadingResponse } from "@/types";
import { ReadingClosing, type SaveControls } from "./ReadingClosing";
import { LongInterpretations } from "./LongInterpretations";
import { CardsTogether } from "./CardsTogether";
import { paragraphs } from "@/lib/reading-text";
import { Button, Card } from "@josefinaestevez/ui";
import { useLanguage } from "@/contexts/LanguageContext";
import { cardName } from "@/lib/cards";
import { positionLabel, spreadGridClass } from "@/lib/spreads";

interface ReadingDisplayProps {
  reading: ReadingResponse;
  drawnCards: DrawnCard[];
  save: SaveControls;
  onNewReading: () => void;
  /** Offered on a reading of several cards: switch to reading it one card at a time. */
  onStepByStep?: () => void;
  /** Focused when the reader switches to this view. */
  headingRef?: React.Ref<HTMLHeadingElement>;
}

export function ReadingDisplay({
  reading,
  drawnCards,
  save,
  onNewReading,
  onStepByStep,
  headingRef,
}: ReadingDisplayProps) {
  const { t, language } = useLanguage();
  const { interpretations } = reading;
  const spreadGrid = spreadGridClass(drawnCards.length);

  return (
    <article className="w-full max-w-6xl mx-auto px-4 py-10 space-y-14">
      {/* Title + summary */}
      <header className="text-center space-y-4 max-w-2xl mx-auto">
        <p className="font-sans text-arcana-muted text-xs uppercase tracking-widest">{t.readingDisplay.tagline}</p>
        <h1 ref={headingRef} tabIndex={-1} className="font-serif text-4xl text-arcana-parchment outline-none">
          {reading.title}
        </h1>
        <p className="font-sans text-arcana-accent text-base leading-relaxed">{reading.summary}</p>
        {onStepByStep && (
          <Button variant="ghost" onClick={onStepByStep}>
            {t.readingSteps.stepByStep}
          </Button>
        )}
      </header>

      {/* Card interpretations: one column on small screens, one per card from md up */}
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
                {positionLabel(reading.position_labels[i], drawnCard.position, t.positions)}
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

      <CardsTogether title={t.readingDisplay.togetherTitle} text={reading.together} />

      <ReadingClosing reading={reading} save={save} onNewReading={onNewReading} />
    </article>
  );
}
