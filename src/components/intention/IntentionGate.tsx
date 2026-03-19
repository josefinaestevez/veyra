"use client";

import { useEffect, useState } from "react";
import { IntentionMenu } from "./IntentionMenu";
import { OwnQuestionInput } from "./OwnQuestionInput";
import { FindOneInput } from "./FindOneInput";
import { useLanguage } from "@/contexts/LanguageContext";
import { DeckFilter } from "@/types";

type View = "menu" | "own-question" | "find-one";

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
  const { t } = useLanguage();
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
          onBlind={onProceedBlind}
          onQuick={onProceedQuick}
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

      {/* Deck filter toggle — always visible */}
      <div className="flex items-center justify-center gap-1 pt-2">
        <button
          onClick={() => onSetDeckFilter("full")}
          className={`font-sans text-xs px-3 py-1.5 rounded-full border transition-all ${
            deckFilter === "full"
              ? "border-arcana-gold/50 text-arcana-gold bg-arcana-gold/10"
              : "border-arcana-gold/15 text-arcana-mist/40 hover:text-arcana-mist/60"
          }`}
        >
          {t.intention.deckFull}
        </button>
        <button
          onClick={() => onSetDeckFilter("major")}
          className={`font-sans text-xs px-3 py-1.5 rounded-full border transition-all ${
            deckFilter === "major"
              ? "border-arcana-gold/50 text-arcana-gold bg-arcana-gold/10"
              : "border-arcana-gold/15 text-arcana-mist/40 hover:text-arcana-mist/60"
          }`}
        >
          {t.intention.deckMajor}
        </button>
      </div>
    </div>
  );
}
