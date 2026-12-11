"use client";

import { useRef, useState } from "react";
import { useLanguage } from "@/contexts/LanguageContext";
import { Button, inputVariants } from "@josefinaestevez/ui";
import type { ReadingType } from "@/lib/spreads";
import { SpreadGlyph } from "./SpreadGlyph";

interface QuestionStepProps {
  type: ReadingType;
  /** The reader's question, or null for an open reading. */
  onSubmit: (intention: string | null) => void;
  onBack: () => void;
}

const STARTERS = ["decision", "feeling", "relationship"] as const;

/** The second step: an optional question. Left empty, the reading is an open one. */
export function QuestionStep({ type, onSubmit, onBack }: QuestionStepProps) {
  const { t } = useLanguage();
  const [value, setValue] = useState("");
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const { label, desc } = t.intention.types[type];

  function start(text: string) {
    setValue(text);
    const textarea = textareaRef.current;
    if (!textarea) return;
    textarea.focus();
    // The caret goes after the starter, ready to finish the sentence.
    requestAnimationFrame(() => textarea.setSelectionRange(text.length, text.length));
  }

  return (
    <div className="w-full max-w-xl mx-auto space-y-6">
      <button
        type="button"
        onClick={onBack}
        className="font-sans text-arcana-muted text-sm hover:text-arcana-mist transition-colors min-h-11"
      >
        {t.intention.back}
      </button>

      <div className="space-y-4 text-center">
        <div className="mx-auto max-w-xs">
          <SpreadGlyph type={type} />
        </div>
        <h1 className="font-serif text-3xl text-arcana-parchment">{label}</h1>
        <p className="font-sans text-arcana-mist text-sm">{desc}</p>
      </div>

      <div className="rounded-xl bg-arcana-accent/[0.07] px-4 py-3 space-y-1">
        <p className="font-sans text-arcana-parchment text-sm">{t.intention.noQuestionTitle}</p>
        <p className="font-sans text-arcana-mist text-sm leading-relaxed">{t.intention.noQuestionBody}</p>
      </div>

      <div className="space-y-3">
        <label htmlFor="reading-question" className="block font-sans text-arcana-parchment text-sm">
          {t.intention.questionLabel} <span className="text-arcana-muted">{t.intention.optional}</span>
        </label>
        <textarea
          ref={textareaRef}
          id="reading-question"
          value={value}
          onChange={(e) => setValue(e.target.value)}
          placeholder={t.intention.questionPlaceholder}
          maxLength={280}
          rows={3}
          className={inputVariants({ className: "resize-none rounded-xl p-4 leading-relaxed" })}
        />
        <div role="group" aria-label={t.intention.startersLabel} className="flex flex-wrap gap-2">
          {STARTERS.map((key) => (
            <button
              key={key}
              type="button"
              onClick={() => start(t.intention.starters[key].text)}
              className="min-h-9 rounded-full border border-arcana-accent/25 px-3.5 font-sans text-sm text-arcana-mist transition-colors hover:border-arcana-accent/50 hover:text-arcana-parchment"
            >
              {t.intention.starters[key].label}
            </button>
          ))}
        </div>
      </div>

      <div className="space-y-3">
        <Button className="w-full" size="lg" onClick={() => onSubmit(value.trim() || null)}>
          {t.intention.submit}
        </Button>
        <p className="font-sans text-arcana-muted text-sm text-center">{t.intention.emptyNote}</p>
        <p className="font-sans text-arcana-muted text-xs text-center">{t.intention.privacyNote}</p>
      </div>
    </div>
  );
}
