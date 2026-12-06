"use client";

import { useState } from "react";
import { useLanguage } from "@/contexts/LanguageContext";
import { IntentionMenu } from "./IntentionMenu";
import { OwnQuestionInput } from "./OwnQuestionInput";

type View = "menu" | "own-question";

interface IntentionGateProps {
  onCommitIntention: (intention: string) => void;
  onProceedBlind: () => void;
}

export function IntentionGate({ onCommitIntention, onProceedBlind }: IntentionGateProps) {
  const { t } = useLanguage();
  const [view, setView] = useState<View>("menu");

  return (
    <div className="w-full max-w-2xl mx-auto px-4 space-y-6">
      {/* The menu has a visible h1; the other views have no visible heading. */}
      {view !== "menu" && <h1 className="sr-only">{t.reading.title}</h1>}

      {view === "menu" && <IntentionMenu onOwnQuestion={() => setView("own-question")} onBlind={onProceedBlind} />}

      {view === "own-question" && <OwnQuestionInput onSubmit={onCommitIntention} onBack={() => setView("menu")} />}
    </div>
  );
}
