"use client";

import type { ReactNode, Ref } from "react";
import Image from "next/image";
import { Button } from "@josefinaestevez/ui";
import { DrawnCard, ReadingResponse } from "@/types";
import { useLanguage } from "@/contexts/LanguageContext";
import { CardReveal } from "@/components/cards/CardReveal";
import { cardName } from "@/lib/cards";
import { paragraphs } from "@/lib/reading-text";
import { positionLabel } from "@/lib/spreads";
import { spreadLabel, stepProgress } from "@/lib/translations";
import { ReadingClosing, type SaveControls } from "./ReadingClosing";

// The screens of a reading of several cards, read one card at a time (#236):
// an opening, one step per card, and a last step with the cards together.
// ReadingFlow decides which one shows.

const STEP_CLASS = "w-full max-w-xl mx-auto flex flex-col gap-8";

/** "See the whole reading", at the top of every step once the reading is ready. */
function StepsTopBar({ onWholeReading }: { onWholeReading?: () => void }) {
  const { t } = useLanguage();
  return (
    <div className="flex justify-end min-h-10">
      {onWholeReading && (
        <Button variant="ghost" onClick={onWholeReading}>
          {t.readingSteps.wholeReading}
        </Button>
      )}
    </div>
  );
}

/** Back and the step's main action, side by side within thumb reach. */
function StepsNav({ back, next }: { back: ReactNode; next: ReactNode }) {
  return (
    <div className="grid grid-cols-[1fr_2fr] gap-3 [&>*]:w-full">
      {back}
      {next}
    </div>
  );
}

interface OpeningProps {
  /** Null while the reading is being written. */
  reading: ReadingResponse | null;
  drawnCards: DrawnCard[];
  intention: string | null;
  onBegin: () => void;
  onWholeReading?: () => void;
  headingRef?: Ref<HTMLHeadingElement>;
}

/** The title, the reader's question and the cards face down, with Begin. */
export function StepsOpening({ reading, drawnCards, intention, onBegin, onWholeReading, headingRef }: OpeningProps) {
  const { t } = useLanguage();
  return (
    <section className={STEP_CLASS}>
      <StepsTopBar onWholeReading={reading ? onWholeReading : undefined} />
      <div className="flex flex-col items-center gap-7 text-center">
        <p className="font-sans text-xs uppercase tracking-widest text-arcana-accent">
          {spreadLabel(t, drawnCards.length)}
        </p>
        <h1 ref={headingRef} tabIndex={-1} className="font-serif text-4xl text-arcana-parchment outline-none">
          {reading ? reading.title : t.reading.title}
        </h1>
        {intention && (
          <div className="space-y-1 max-w-sm">
            <p className="font-sans text-xs uppercase tracking-widest text-arcana-muted">
              {t.readingSteps.yourQuestion}
            </p>
            <p className="font-serif text-xl italic text-arcana-parchment">{intention}</p>
          </div>
        )}
        <div aria-hidden="true" className="flex flex-wrap justify-center gap-2 max-w-xs">
          {drawnCards.map(({ card }) => (
            <div
              key={card.id}
              className="h-20 w-12 rounded-md border border-arcana-accent/35"
              style={{ background: "radial-gradient(ellipse at 30% 30%, #2a2040 0%, #0D0D0F 70%)" }}
            />
          ))}
        </div>
        <p className="font-sans text-sm text-arcana-mist max-w-xs">
          {reading ? t.readingSteps.intro : t.readingSteps.preparing}
        </p>
        <Button variant="primary" onClick={onBegin} isLoading={!reading} disabled={!reading}>
          {t.readingSteps.begin}
        </Button>
      </div>
    </section>
  );
}

/** Small outline of the spread, with the cards turned so far and the current one. */
function SpreadProgress({ total, current, turned }: { total: number; current: number; turned: number }) {
  return (
    <div aria-hidden="true" className="flex justify-center gap-1.5">
      {Array.from({ length: total }, (_, i) => (
        <span
          key={i}
          className={`h-7 w-[18px] rounded-sm border ${
            i === current
              ? "border-2 border-arcana-accent bg-arcana-accent/25"
              : i < turned
                ? "border-arcana-mist/60 bg-arcana-parchment/60"
                : "border-arcana-accent/35 bg-arcana-accent/5"
          }`}
        />
      ))}
    </div>
  );
}

interface CardStepProps {
  reading: ReadingResponse;
  drawnCards: DrawnCard[];
  /** Which card, from 0. */
  index: number;
  /** How many cards have been turned over so far. */
  turned: number;
  onTurn: () => void;
  onBack: () => void;
  onNext: () => void;
  onWholeReading: () => void;
  headingRef?: Ref<HTMLHeadingElement>;
}

/** One card: turned over here, then its meaning, short and deep. */
export function CardStep({
  reading,
  drawnCards,
  index,
  turned,
  onTurn,
  onBack,
  onNext,
  onWholeReading,
  headingRef,
}: CardStepProps) {
  const { t } = useLanguage();
  const drawnCard = drawnCards[index];
  const revealed = index < turned;
  const label = positionLabel(reading.position_labels[index], drawnCard.position, t.positions);
  const interpretation = reading.interpretations[index];
  const last = index === drawnCards.length - 1;

  return (
    <section className={STEP_CLASS}>
      <StepsTopBar onWholeReading={onWholeReading} />
      <div className="flex flex-col items-center gap-2">
        <SpreadProgress total={drawnCards.length} current={index} turned={turned} />
        <h1 ref={headingRef} tabIndex={-1} className="font-sans text-xs text-arcana-mist outline-none">
          {stepProgress(t, index + 1, drawnCards.length)}
        </h1>
      </div>

      <div className="flex flex-col items-center gap-3">
        <CardReveal
          key={drawnCard.card.id}
          drawnCard={drawnCard}
          positionLabel={label}
          revealed={revealed}
          onFlipped={onTurn}
        />
        {!revealed && <p className="font-sans text-sm text-arcana-mist">{t.readingSteps.tapHint}</p>}
      </div>

      {revealed && interpretation && (
        <div className="space-y-4 motion-safe:animate-card-enter">
          {paragraphs(interpretation.short).map((para, i) => (
            <p key={i} className="font-serif text-xl italic text-center text-arcana-parchment leading-snug">
              {para}
            </p>
          ))}
          {paragraphs(interpretation.long).map((para, i) => (
            <p key={i} className="font-sans text-base text-arcana-parchment/85 leading-relaxed">
              {para}
            </p>
          ))}
        </div>
      )}

      <StepsNav
        back={
          <Button variant="ghost" onClick={onBack}>
            {t.readingSteps.back}
          </Button>
        }
        next={
          <Button variant="primary" onClick={revealed ? onNext : onTurn}>
            {!revealed ? t.readingSteps.turnOver : last ? t.readingSteps.toTogether : t.readingSteps.next}
          </Button>
        }
      />
    </section>
  );
}

interface EndingProps {
  reading: ReadingResponse;
  drawnCards: DrawnCard[];
  save: SaveControls;
  onBack: () => void;
  onNewReading: () => void;
  onWholeReading: () => void;
  headingRef?: Ref<HTMLHeadingElement>;
}

/** The last step: the summary and the cards together, then the reading's end. */
export function StepsEnding({
  reading,
  drawnCards,
  save,
  onBack,
  onNewReading,
  onWholeReading,
  headingRef,
}: EndingProps) {
  const { t, language } = useLanguage();
  return (
    <section className="w-full max-w-4xl mx-auto flex flex-col gap-12">
      <div className={STEP_CLASS}>
        <StepsTopBar onWholeReading={onWholeReading} />
        <ul className="flex flex-wrap justify-center gap-2">
          {drawnCards.map(({ card }) => (
            <li key={card.id} className="relative h-24 w-14 rounded-md overflow-hidden bg-arcana-parchment">
              <Image src={card.imageUrl} alt={cardName(card, language)} fill sizes="56px" className="object-contain" />
            </li>
          ))}
        </ul>
        <div className="space-y-4">
          <h1
            ref={headingRef}
            tabIndex={-1}
            className="font-serif text-3xl text-center text-arcana-accent outline-none"
          >
            {t.readingDisplay.togetherTitle}
          </h1>
          <p className="font-serif text-xl text-center text-arcana-parchment leading-snug">{reading.summary}</p>
          {paragraphs(reading.together).map((para, i) => (
            <p key={i} className="font-sans text-base text-arcana-parchment/85 leading-relaxed">
              {para}
            </p>
          ))}
        </div>
      </div>
      <ReadingClosing
        reading={reading}
        save={save}
        onNewReading={onNewReading}
        extraAction={
          <Button variant="ghost" onClick={onBack}>
            {t.readingSteps.back}
          </Button>
        }
      />
    </section>
  );
}
