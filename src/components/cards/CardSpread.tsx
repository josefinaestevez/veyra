"use client";

import { useState } from "react";
import { DrawnCard } from "@/types";
import { CardReveal } from "./CardReveal";
import { Button, Card } from "@josefinaestevez/ui";
import { useLanguage } from "@/contexts/LanguageContext";
import { spreadGridClass } from "@/lib/spreads";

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
      <div className={spreadGridClass(cards.length)}>
        {cards.map((drawnCard, index) => (
          <Card key={drawnCard.card.id} variant="muted" className="flex flex-col items-center gap-4">
            <CardReveal drawnCard={drawnCard} delay={index * 200} onFlipped={() => setFlippedCount((n) => n + 1)} />
          </Card>
        ))}
      </div>

      {/* Inert (not focusable, hidden from assistive tech) until every card is revealed */}
      <div
        className="text-center space-y-3 transition-opacity duration-500 motion-reduce:transition-none"
        style={{ opacity: allFlipped ? 1 : 0 }}
        inert={!allFlipped}
      >
        {/* Only a daily card shows this today (more cards are read step by step), but keep both lines. */}
        <p className="font-text text-text-secondary text-sm max-w-xs">
          {cards.length === 1 ? t.reading.spreadConfirmOne : t.reading.spreadConfirm}
        </p>
        <Button onClick={onConfirm}>{cards.length === 1 ? t.reading.getReadingOne : t.reading.getReading}</Button>
      </div>
    </div>
  );
}
