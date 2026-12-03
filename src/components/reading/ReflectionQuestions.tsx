"use client";

import { useLanguage } from "@/contexts/LanguageContext";

interface ReflectionQuestionsProps {
  questions: string[];
}

export function ReflectionQuestions({ questions }: ReflectionQuestionsProps) {
  const { t } = useLanguage();

  return (
    <div className="space-y-2">
      <h3 className="font-serif text-arcana-accent text-lg">
        {t.readingDisplay.reflectionTitle}
      </h3>
      <ol className="space-y-3">
        {questions.map((q, i) => (
          <li key={i} className="flex gap-3 items-start">
            <span className="font-sans text-arcana-accent/60 text-sm mt-0.5 shrink-0">
              {i + 1}.
            </span>
            <p className="font-sans text-arcana-parchment/80 text-sm leading-relaxed border-l border-arcana-accent/30 pl-3">
              {q}
            </p>
          </li>
        ))}
      </ol>
    </div>
  );
}
