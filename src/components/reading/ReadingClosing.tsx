"use client";

import type { ReactNode } from "react";
import { LocalizedLink as Link } from "@/components/ui/LocalizedLink";
import { Button, buttonVariants } from "@josefinaestevez/ui";
import { ReadingResponse } from "@/types";
import { useLanguage } from "@/contexts/LanguageContext";
import type { useSaveReading } from "@/hooks/useSaveReading";
import { ReflectionQuestions } from "./ReflectionQuestions";

/** What `useSaveReading` gives the page showing the reading. */
export type SaveControls = Pick<ReturnType<typeof useSaveReading>, "saveState" | "savedRef" | "save">;

interface ReadingClosingProps {
  reading: ReadingResponse;
  save: SaveControls;
  onNewReading: () => void;
  /** Shown first in the row of buttons (Back, on the last step). */
  extraAction?: ReactNode;
}

/**
 * The end of a reading: reflection questions, next steps, the closing line,
 * Save to journal and Start a new reading. Shared by the whole-reading view
 * and the last step of a step-by-step reading.
 */
export function ReadingClosing({
  reading,
  save: { saveState, savedRef, save },
  onNewReading,
  extraAction,
}: ReadingClosingProps) {
  const { t } = useLanguage();

  return (
    <>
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

        <div className="flex flex-col items-center gap-4">
          {(saveState === "error" || saveState === "limited" || saveState === "full") && (
            <p role="alert" className="font-sans text-arcana-mist text-sm">
              {saveState === "limited"
                ? t.readingDisplay.saveLimited
                : saveState === "full"
                  ? t.readingDisplay.journalFull
                  : t.readingDisplay.saveError}
            </p>
          )}
          {/* One row where there is room; on a phone, Start a new reading wraps below. */}
          <div className="flex flex-wrap items-center justify-center gap-3">
            {extraAction}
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
              <p ref={savedRef} tabIndex={-1} className="font-sans text-arcana-accent text-sm outline-none px-2">
                {t.readingDisplay.savedToJournal}
              </p>
            )}
            <Button variant="ghost" onClick={onNewReading}>
              {t.readingDisplay.newReading}
            </Button>
          </div>
        </div>
      </footer>
    </>
  );
}
