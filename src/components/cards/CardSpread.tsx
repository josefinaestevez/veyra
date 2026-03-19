"use client";

import { useState } from "react";
import { DrawnCard } from "@/types";
import { CardReveal } from "./CardReveal";
import { Button } from "@/components/ui/Button";
import { useLanguage } from "@/contexts/LanguageContext";

interface CardSpreadProps {
  cards: DrawnCard[];
  onConfirm: () => void;
}

export function CardSpread({ cards, onConfirm }: CardSpreadProps) {
  const { t } = useLanguage();
  const [flippedCount, setFlippedCount] = useState(0);

  const allFlipped = flippedCount >= cards.length;

  return (
    <div className="flex flex-col items-center gap-10 w-full max-w-6xl px-4">
      <div className={`grid gap-8 w-full ${cards.length === 1 ? "max-w-xs mx-auto" : "grid-cols-1 md:grid-cols-3"}`}>
        {cards.map((drawnCard, index) => (
          <div
            key={drawnCard.card.id}
            className="flex flex-col items-center gap-4 border border-arcana-gold/10 rounded-xl p-6 bg-white/[0.02]"
          >
            <CardReveal
              drawnCard={drawnCard}
              delay={index * 200}
              onFlipped={() => setFlippedCount((n) => n + 1)}
            />
          </div>
        ))}
      </div>

      <div
        className="text-center space-y-3 transition-opacity duration-500"
        style={{ opacity: allFlipped ? 1 : 0, pointerEvents: allFlipped ? "auto" : "none" }}
      >
        <p className="font-sans text-arcana-mist text-sm max-w-xs">{t.reading.spreadConfirm}</p>
        <Button onClick={onConfirm}>{t.reading.getReading}</Button>
      </div>
    </div>
  );
}
