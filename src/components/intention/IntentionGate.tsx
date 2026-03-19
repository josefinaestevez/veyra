"use client";

import { useEffect, useState } from "react";
import { IntentionMenu } from "./IntentionMenu";
import { OwnQuestionInput } from "./OwnQuestionInput";
import { FindOneInput } from "./FindOneInput";
import { CuratedQuestionsInput } from "./CuratedQuestionsInput";
import { DeckFilter } from "@/types";

type View = "menu" | "own-question" | "find-one" | "curated";

interface IntentionGateProps {
  suggestedQuestions: string[];
  isSuggesting: boolean;
  onCommitIntention: (intention: string) => void;
  onRequestSuggestions: (context: string) => Promise<void>;
  onPickSuggestion: (question: string) => void;
  onProceedBlind: () => void;
  onProceedQuick: () => void;
  deckFilter: DeckFilter;
  onSetDeckFilter: (filter: DeckFilter) => void;
}

export function IntentionGate({
  suggestedQuestions,
  isSuggesting,
  onCommitIntention,
  onRequestSuggestions,
  onPickSuggestion,
  onProceedBlind,
  onProceedQuick,
  deckFilter,
  onSetDeckFilter,
}: IntentionGateProps) {
  const [view, setView] = useState<View>("menu");

  // When suggestions arrive, ensure we're on the find-one view
  useEffect(() => {
    if (suggestedQuestions.length > 0) setView("find-one");
  }, [suggestedQuestions.length]);

  return (
    <div className="w-full max-w-2xl mx-auto px-4 space-y-8">
      {view === "menu" && (
        <IntentionMenu
          onOwnQuestion={() => setView("own-question")}
          onFindOne={() => setView("find-one")}
          onExplore={() => setView("curated")}
          onBlind={onProceedBlind}
          onQuick={onProceedQuick}
          deckFilter={deckFilter}
          onSetDeckFilter={onSetDeckFilter}
        />
      )}

      {view === "own-question" && (
        <OwnQuestionInput
          onSubmit={onCommitIntention}
          onBack={() => setView("menu")}
        />
      )}

      {view === "find-one" && (
        <FindOneInput
          suggestedQuestions={suggestedQuestions}
          isSuggesting={isSuggesting}
          onRequestSuggestions={onRequestSuggestions}
          onPickSuggestion={onPickSuggestion}
          onBack={() => setView("menu")}
        />
      )}

      {view === "curated" && (
        <CuratedQuestionsInput
          onPickQuestion={onCommitIntention}
          onBack={() => setView("menu")}
        />
      )}

    </div>
  );
}
