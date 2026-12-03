"use client";

import { useState } from "react";
import { useLanguage } from "@/contexts/LanguageContext";
import { Button } from "@josefinaestevez/ui";

interface FindOneInputProps {
  suggestedQuestions: string[];
  isSuggesting: boolean;
  onRequestSuggestions: (context: string) => Promise<void>;
  onPickSuggestion: (question: string) => void;
  onBack: () => void;
}

export function FindOneInput({
  suggestedQuestions,
  isSuggesting,
  onRequestSuggestions,
  onPickSuggestion,
  onBack,
}: FindOneInputProps) {
  const { t } = useLanguage();
  const [context, setContext] = useState("");
  const trimmed = context.trim();

  const showPicker = suggestedQuestions.length > 0;

  return (
    <div className="w-full max-w-xl mx-auto space-y-6">
      {!showPicker ? (
        <>
          <p className="font-sans text-arcana-mist text-sm text-center">
            {t.intention.findOnePrompt}
          </p>
          <textarea
            value={context}
            onChange={(e) => setContext(e.target.value)}
            placeholder={t.intention.findOnePlaceholder}
            maxLength={300}
            rows={3}
            className="w-full bg-transparent border border-arcana-accent/30 rounded-xl p-4 font-sans text-arcana-parchment text-sm leading-relaxed placeholder:text-arcana-mist/40 focus:outline-none focus:border-arcana-accent/60 resize-none transition-colors"
          />
          <p className="font-sans text-arcana-mist/40 text-xs text-center">
            {t.intention.privacyNote}
          </p>
          <div className="flex items-center justify-between">
            <button
              onClick={onBack}
              className="font-sans text-arcana-mist/50 text-sm hover:text-arcana-mist transition-colors"
            >
              {t.intention.back}
            </button>
            <Button
              onClick={() => onRequestSuggestions(trimmed)}
              disabled={trimmed.length < 3}
              isLoading={isSuggesting}
            >
              {t.intention.findOneSubmit}
            </Button>
          </div>
        </>
      ) : (
        <>
          <p className="font-sans text-arcana-mist text-sm text-center">
            {t.intention.pickPrompt}
          </p>
          <div className="space-y-3">
            {suggestedQuestions.map((q, i) => (
              <button
                key={i}
                onClick={() => onPickSuggestion(q)}
                className="w-full text-left border border-arcana-accent/15 rounded-xl px-5 py-4 font-sans text-arcana-parchment/80 text-sm leading-relaxed hover:border-arcana-accent/40 hover:text-arcana-parchment hover:bg-white/[0.03] transition-all"
              >
                {q}
              </button>
            ))}
          </div>
          <button
            onClick={onBack}
            className="font-sans text-arcana-mist/50 text-sm hover:text-arcana-mist transition-colors block mx-auto"
          >
            {t.intention.back}
          </button>
        </>
      )}
    </div>
  );
}
