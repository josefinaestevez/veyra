"use client";

import { useLanguage } from "@/contexts/LanguageContext";
import { CURATED_THEMES } from "@/constants/curatedQuestions";

interface CuratedQuestionsInputProps {
  onPickQuestion: (question: string) => void;
  onBack: () => void;
}

export function CuratedQuestionsInput({ onPickQuestion, onBack }: CuratedQuestionsInputProps) {
  const { t, language } = useLanguage();

  return (
    <div className="w-full max-w-xl mx-auto space-y-6">
      {CURATED_THEMES.map((theme) => (
        <div key={theme.key} className="space-y-2">
          <p className="font-sans text-arcana-accent/60 text-xs uppercase tracking-widest">
            {t.intention[theme.labelKey]}
          </p>
          <div className="space-y-2">
            {theme.questions.map((q, i) => (
              <button
                key={i}
                onClick={() => onPickQuestion(q[language])}
                className="w-full text-left border border-arcana-accent/15 rounded-xl px-5 py-3 font-sans text-arcana-parchment/80 text-sm leading-relaxed hover:border-arcana-accent/40 hover:text-arcana-parchment hover:bg-white/[0.03] transition-all"
              >
                {q[language]}
              </button>
            ))}
          </div>
        </div>
      ))}

      <button
        onClick={onBack}
        className="font-sans text-arcana-mist/50 text-sm hover:text-arcana-mist transition-colors block mx-auto"
      >
        {t.intention.back}
      </button>
    </div>
  );
}
