"use client";

import { Button } from "@josefinaestevez/ui";
import { useLanguage } from "@/contexts/LanguageContext";

interface CardDeckProps {
  onDraw: () => void;
}

export function CardDeck({ onDraw }: CardDeckProps) {
  const { t } = useLanguage();

  return (
    <div className="flex flex-col items-center gap-10">
      <div className="relative h-52 w-36">
        {[3, 2, 1, 0].map((offset) => (
          <div
            key={offset}
            className="absolute inset-0 rounded-xl border border-arcana-accent/20 bg-arcana-ink"
            style={{
              transform: `translate(${offset * 3}px, ${offset * -3}px)`,
              zIndex: offset === 0 ? 10 : offset,
              background: offset === 0 ? "radial-gradient(ellipse at 30% 30%, #2a2040 0%, #0D0D0F 70%)" : undefined,
            }}
          >
            {offset === 0 && (
              <div className="absolute inset-3 rounded-lg border border-arcana-accent/30 flex items-center justify-center">
                <span aria-hidden="true" className="font-serif text-arcana-accent/60 text-3xl select-none">
                  ✦
                </span>
              </div>
            )}
          </div>
        ))}
      </div>

      <div className="text-center space-y-3">
        <p className="font-sans text-arcana-mist text-sm max-w-xs">{t.reading.drawPrompt}</p>
        <Button onClick={onDraw} size="lg">
          {t.reading.drawCards}
        </Button>
      </div>
    </div>
  );
}
