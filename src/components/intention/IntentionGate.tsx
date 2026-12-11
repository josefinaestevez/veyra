"use client";

import { useState } from "react";
import { SPREADS, type ReadingType } from "@/lib/spreads";
import { ReadingTypeMenu } from "./ReadingTypeMenu";
import { QuestionStep } from "./QuestionStep";

interface IntentionGateProps {
  /** Draws the cards: the reading type, and the reader's question or null for an open reading. */
  onDraw: (type: ReadingType, intention: string | null) => void;
  /** Opens on this type's question step instead of the menu (a "Try it" link). Read on mount only. */
  initialType?: ReadingType | null;
}

/**
 * Starts a reading: pick a reading type, then add an optional question. A
 * daily card skips the question and is drawn straight away.
 */
export function IntentionGate({ onDraw, initialType = null }: IntentionGateProps) {
  const [type, setType] = useState<ReadingType | null>(initialType);
  // Kept here, so going back to change the reading type keeps the question.
  const [question, setQuestion] = useState("");

  function choose(chosen: ReadingType) {
    if (SPREADS[chosen].asksQuestion) setType(chosen);
    else onDraw(chosen, null);
  }

  return (
    <div className="w-full max-w-2xl mx-auto px-4 space-y-6">
      {type === null ? (
        <ReadingTypeMenu onChoose={choose} />
      ) : (
        <QuestionStep
          type={type}
          value={question}
          onChange={setQuestion}
          onSubmit={(intention) => onDraw(type, intention)}
          onBack={() => setType(null)}
        />
      )}
    </div>
  );
}
