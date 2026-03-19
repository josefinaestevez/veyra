"use client";

import { DrawnCard } from "@/types";
import { CardReveal } from "./CardReveal";
import { Button } from "@/components/ui/Button";

interface CardSpreadProps {
  cards: DrawnCard[];
  onConfirm: () => void;
}

/**
 * Renders 3 cards in a horizontal spread on desktop, vertical on mobile.
 * Each card flips with a staggered delay for a sequential reveal effect.
 */
export function CardSpread({ cards, onConfirm }: CardSpreadProps) {
  return (
    <div className="flex flex-col items-center gap-10">
      <div className="flex flex-col sm:flex-row items-center sm:items-start gap-8 sm:gap-6">
        {cards.map((drawnCard, index) => (
          <CardReveal
            key={drawnCard.card.id}
            drawnCard={drawnCard}
            delay={index * 400} // staggered flip: 0ms, 400ms, 800ms
          />
        ))}
      </div>

      <div className="text-center space-y-3">
        <p className="font-sans text-arcana-mist text-sm max-w-xs">
          These are your cards. When you&apos;re ready, receive your reading.
        </p>
        <Button onClick={onConfirm}>Get My Reading</Button>
      </div>
    </div>
  );
}
