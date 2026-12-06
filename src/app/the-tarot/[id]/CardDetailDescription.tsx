"use client";

import type { CardDescription } from "@/lib/cardDescriptions";
import { useLanguage } from "@/contexts/LanguageContext";
import { Translations } from "@/lib/translations";

export function CardDetailDescription({ description }: { description: CardDescription }) {
  const { language } = useLanguage();
  return <p className="font-sans text-arcana-parchment/80 text-sm leading-relaxed">{description[language]}</p>;
}

/** A "The Tarot" section string in the reader's language. */
export function LearnText({ name }: { name: keyof Translations["learn"] }) {
  const { t } = useLanguage();
  return <>{t.learn[name]}</>;
}
