"use client";

import { Button } from "@/components/ui/Button";

interface CardDeckProps {
  onDraw: () => void;
}

/**
 * Renders a decorative face-down card stack.
 * The stacked shadow effect is purely CSS — no card data needed here.
 */
export function CardDeck({ onDraw }: CardDeckProps) {
  return (
    <div className="flex flex-col items-center gap-10">
      {/* Decorative stacked card backs */}
      <div className="relative h-52 w-36">
        {[3, 2, 1, 0].map((offset) => (
          <div
            key={offset}
            className="absolute inset-0 rounded-xl border border-arcana-gold/20 bg-arcana-ink"
            style={{
              transform: `translate(${offset * 3}px, ${offset * -3}px)`,
              zIndex: offset === 0 ? 10 : offset,
              background:
                offset === 0
                  ? "radial-gradient(ellipse at 30% 30%, #2a2040 0%, #0D0D0F 70%)"
                  : undefined,
            }}
          >
            {/* Top card gets decorative pattern */}
            {offset === 0 && (
              <div className="absolute inset-3 rounded-lg border border-arcana-gold/30 flex items-center justify-center">
                <span className="font-serif text-arcana-gold/60 text-3xl select-none">
                  ✦
                </span>
              </div>
            )}
          </div>
        ))}
      </div>

      <div className="text-center space-y-3">
        <p className="font-sans text-arcana-mist text-sm max-w-xs">
          Take a breath. When you feel ready, draw your three cards.
        </p>
        <Button onClick={onDraw} size="lg">
          Draw Cards
        </Button>
      </div>
    </div>
  );
}
