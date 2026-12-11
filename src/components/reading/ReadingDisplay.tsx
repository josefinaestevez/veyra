"use client";

import Image from "next/image";
import { LocalizedLink as Link } from "@/components/ui/LocalizedLink";
import { DrawnCard, ReadingResponse, ResumedSave } from "@/types";
import { ReflectionQuestions } from "./ReflectionQuestions";
import { LongInterpretations } from "./LongInterpretations";
import { CardsTogether } from "./CardsTogether";
import { paragraphs } from "@/lib/reading-text";
import { Button, Card, buttonVariants } from "@josefinaestevez/ui";
import { useLanguage } from "@/contexts/LanguageContext";
import { cardName } from "@/lib/cards";
import { useSaveReading } from "@/hooks/useSaveReading";
import { positionLabel, spreadGridClass } from "@/lib/spreads";

interface ReadingDisplayProps {
  reading: ReadingResponse;
  drawnCards: DrawnCard[];
  intention: string | null;
  /** Restored after a sign-in that left the page, with a save pending. */
  resume?: ResumedSave | null;
  onReset: () => void;
}

export function ReadingDisplay({ reading, drawnCards, intention, resume = null, onReset }: ReadingDisplayProps) {
  const { t, language } = useLanguage();
  const { interpretations } = reading;
  const spreadGrid = spreadGridClass(drawnCards.length);
  const { saveState, savedRef, save, abandon } = useSaveReading({ reading, drawnCards, intention, resume });

  function handleReset() {
    abandon();
    onReset();
  }

  return (
    <article className="w-full max-w-6xl mx-auto px-4 py-10 space-y-14">
      {/* Title + summary */}
      <header className="text-center space-y-4 max-w-2xl mx-auto">
        <p className="font-sans text-arcana-muted text-xs uppercase tracking-widest">{t.readingDisplay.tagline}</p>
        <h1 className="font-serif text-4xl text-arcana-parchment">{reading.title}</h1>
        <p className="font-sans text-arcana-accent text-base leading-relaxed">{reading.summary}</p>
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

      {/* Reflection + Actions */}
      <section className="grid grid-cols-1 md:grid-cols-2 gap-10 max-w-4xl mx-auto">
        <ReflectionQuestions questions={reading.reflection_questions} />

        <div className="space-y-3">
          <h2 className="font-serif text-arcana-accent text-lg">{t.readingDisplay.actionsTitle}</h2>
          <ol className="space-y-3">
            {reading.actions.map((action, i) => (
              <li key={i} className="flex gap-3 items-start">
                <span className="font-sans text-arcana-accent text-sm mt-0.5 shrink-0">{i + 1}.</span>
                <p className="font-sans text-arcana-parchment/80 text-sm leading-relaxed">{action}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* Closing */}
      <footer className="text-center border-t border-arcana-accent/20 pt-8 space-y-6">
        <p className="font-serif text-arcana-mist text-base italic">&ldquo;{reading.closing}&rdquo;</p>
        <p className="font-sans text-arcana-muted text-xs">{t.readingDisplay.aiNote}</p>

        <div className="flex flex-col items-center gap-3">
          {(saveState === "error" || saveState === "limited" || saveState === "full") && (
            <p role="alert" className="font-sans text-arcana-mist text-sm">
              {saveState === "limited"
                ? t.readingDisplay.saveLimited
                : saveState === "full"
                  ? t.readingDisplay.journalFull
                  : t.readingDisplay.saveError}
            </p>
          )}
          {/* A full journal won't take this reading until some are deleted there. */}
          {saveState === "full" && (
            <Link href="/journal" className={buttonVariants({ variant: "primary" })}>
              {t.readingDisplay.openJournal}
            </Link>
          )}
          {saveState !== "saved" && saveState !== "full" && (
            <Button variant="primary" onClick={save} isLoading={saveState === "saving"}>
              {saveState === "error" ? t.readingDisplay.saveRetry : t.readingDisplay.saveToJournal}
            </Button>
          )}
          {saveState === "saved" && (
            <p ref={savedRef} tabIndex={-1} className="font-sans text-arcana-accent text-sm outline-none">
              {t.readingDisplay.savedToJournal}
            </p>
          )}
          <Button variant="ghost" onClick={handleReset}>
            {t.readingDisplay.newReading}
          </Button>
        </div>
      </footer>
    </article>
  );
}
