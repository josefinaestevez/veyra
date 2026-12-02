"use client";

import { useState } from "react";
import { IntentionMenu } from "./IntentionMenu";
import { OwnQuestionInput } from "./OwnQuestionInput";
import { FindOneInput } from "./FindOneInput";
import { CuratedQuestionsInput } from "./CuratedQuestionsInput";

type View = "menu" | "own-question" | "find-one" | "curated";

interface IntentionGateProps {
  suggestedQuestions: string[];
  isSuggesting: boolean;
  onCommitIntention: (intention: string) => void;
  onRequestSuggestions: (context: string) => Promise<void>;
  onPickSuggestion: (question: string) => void;
  onProceedBlind: () => void;
  onProceedQuick: () => void;
}

export function IntentionGate({
  suggestedQuestions,
  isSuggesting,
  onCommitIntention,
  onRequestSuggestions,
  onPickSuggestion,
  onProceedBlind,
  onProceedQuick,
}: IntentionGateProps) {
  const [view, setView] = useState<View>(() =>
    suggestedQuestions.length > 0 ? "find-one" : "menu"
  );

  return (
    <div className="w-full max-w-2xl mx-auto px-4 space-y-6">
      {view === "menu" && (
        <IntentionMenu
          onOwnQuestion={() => setView("own-question")}
          onFindOne={() => setView("find-one")}
          onExplore={() => setView("curated")}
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

      {view === "curated" && (
        <CuratedQuestionsInput
          onPickQuestion={onCommitIntention}
          onBack={() => setView("menu")}
        />
      )}

    </div>
  );
}
