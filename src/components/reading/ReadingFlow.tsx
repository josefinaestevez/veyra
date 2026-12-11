"use client";

import { useEffect, useRef, useState } from "react";
import { DrawnCard, ReadingResponse, ResumedSave } from "@/types";
import { useLanguage } from "@/contexts/LanguageContext";
import { useSaveReading } from "@/hooks/useSaveReading";
import { ReadingDisplay } from "./ReadingDisplay";
import { CardStep, StepsEnding, StepsOpening } from "./ReadingSteps";

/** How long the "ready" announcement stays in its live region. */
const ANNOUNCEMENT_MS = 5000;

interface ReadingFlowProps {
  /** Null while the reading is being written: only the opening shows. */
  reading: ReadingResponse | null;
  drawnCards: DrawnCard[];
  intention: string | null;
  /** Restored after a sign-in that left the page, with a save pending. */
  resume?: ResumedSave | null;
  onReset: () => void;
}

/**
 * A reading, from the moment its cards are drawn. A reading of several cards
 * is read one card at a time (an opening, one step per card, then the cards
 * together), with the whole reading a click away; a single card, or a reading
 * restored to be saved, shows whole.
 */
export function ReadingFlow({ reading, drawnCards, intention, resume = null, onReset }: ReadingFlowProps) {
  const { t } = useLanguage();
  // "Your reading is ready", announced once when the opening's Begin starts
  // to work, and cleared soon after so nothing else (a language switch)
  // repeats it. A reading shown at once (restored, or a daily card) has none.
  const [shownReading, setShownReading] = useState(reading);
  const [arrived, setArrived] = useState(false);
  if (reading !== shownReading) {
    setShownReading(reading);
    setArrived(shownReading === null && reading !== null && drawnCards.length > 1);
  }
  useEffect(() => {
    if (!arrived) return;
    const timer = setTimeout(() => setArrived(false), ANNOUNCEMENT_MS);
    return () => clearTimeout(timer);
  }, [arrived]);

  return (
    <>
      <p aria-live="polite" className="sr-only">
        {arrived ? t.readingSteps.ready : ""}
      </p>
      {reading ? (
        <ReadingResult
          reading={reading}
          drawnCards={drawnCards}
          intention={intention}
          resume={resume}
          onReset={onReset}
        />
      ) : (
        <StepsOpening reading={null} drawnCards={drawnCards} intention={intention} onBegin={() => {}} />
      )}
    </>
  );
}

/** Steps: 0 is the opening, 1 to n the cards, n + 1 the cards together. */
function ReadingResult({
  reading,
  drawnCards,
  intention,
  resume,
  onReset,
}: ReadingFlowProps & { reading: ReadingResponse; resume: ResumedSave | null }) {
  const stepByStep = drawnCards.length > 1;
  const [view, setView] = useState<"steps" | "whole">(stepByStep && !resume ? "steps" : "whole");
  const [step, setStep] = useState(0);
  // Cards turned over so far: they stay turned when the reader goes back.
  const [turned, setTurned] = useState(0);
  const { saveState, savedRef, save, abandon } = useSaveReading({ reading, drawnCards, intention, resume });
  const saveControls = { saveState, savedRef, save };

  // Each new step or view starts at the top, with focus on its heading so
  // keyboard and screen reader users start there too. Not for the first one
  // shown: the opening has just replaced the one shown while loading.
  const headingRef = useRef<HTMLHeadingElement>(null);
  const shown = useRef({ view, step });
  useEffect(() => {
    if (shown.current.view === view && shown.current.step === step) return;
    shown.current = { view, step };
    window.scrollTo({ top: 0 });
    headingRef.current?.focus();
  }, [view, step]);

  function newReading() {
    abandon();
    onReset();
  }

  const showWhole = () => setView("whole");
  const goTo = (next: number) => setStep(next);

  if (view === "whole") {
    return (
      <ReadingDisplay
        reading={reading}
        drawnCards={drawnCards}
        save={saveControls}
        onNewReading={newReading}
        onStepByStep={
          stepByStep
            ? () => {
                setStep(0);
                setView("steps");
              }
            : undefined
        }
        headingRef={headingRef}
      />
    );
  }

  if (step === 0) {
    return (
      <StepsOpening
        reading={reading}
        drawnCards={drawnCards}
        intention={intention}
        onBegin={() => goTo(1)}
        onWholeReading={showWhole}
        headingRef={headingRef}
      />
    );
  }

  if (step <= drawnCards.length) {
    const index = step - 1;
    return (
      <CardStep
        reading={reading}
        drawnCards={drawnCards}
        index={index}
        turned={turned}
        onTurn={() => setTurned((n) => Math.max(n, index + 1))}
        onBack={() => goTo(step - 1)}
        onNext={() => goTo(step + 1)}
        onWholeReading={showWhole}
        headingRef={headingRef}
      />
    );
  }

  return (
    <StepsEnding
      reading={reading}
      drawnCards={drawnCards}
      save={saveControls}
      onBack={() => goTo(drawnCards.length)}
      onNewReading={newReading}
      onWholeReading={showWhole}
      headingRef={headingRef}
    />
  );
}
