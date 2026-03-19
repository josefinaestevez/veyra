"use client";

import { Card } from "@/types";
import { useLanguage } from "@/contexts/LanguageContext";

export function CardDetailDescription({ card }: { card: Card }) {
  const { language } = useLanguage();
  return (
    <p className="font-sans text-arcana-parchment/80 text-sm leading-relaxed">
      {card.description[language]}
    </p>
  );
}
