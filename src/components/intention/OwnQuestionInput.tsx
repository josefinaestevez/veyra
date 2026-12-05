"use client";

import { useState } from "react";
import { useLanguage } from "@/contexts/LanguageContext";
import { Button, inputVariants } from "@josefinaestevez/ui";

interface OwnQuestionInputProps {
  onSubmit: (intention: string) => void;
  onBack: () => void;
}

export function OwnQuestionInput({ onSubmit, onBack }: OwnQuestionInputProps) {
  const { t } = useLanguage();
  const [value, setValue] = useState("");
  const trimmed = value.trim();

  return (
    <div className="w-full max-w-xl mx-auto space-y-6">
      <textarea
        value={value}
        onChange={(e) => setValue(e.target.value)}
        placeholder={t.intention.ownQuestionPlaceholder}
        maxLength={280}
        rows={4}
        className={inputVariants({ className: "resize-none rounded-xl p-4 leading-relaxed" })}
      />
      <p className="font-sans text-arcana-muted text-xs text-center">
        {t.intention.privacyNote}
      </p>

      <div className="flex items-center justify-between">
        <button
          onClick={onBack}
          className="font-sans text-arcana-muted text-sm hover:text-arcana-mist transition-colors"
        >
          {t.intention.back}
        </button>
        <Button
          onClick={() => onSubmit(trimmed)}
          disabled={trimmed.length < 3}
        >
          {t.intention.ownQuestionSubmit}
        </Button>
      </div>
    </div>
  );
}
