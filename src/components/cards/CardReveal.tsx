"use client";

import { useState } from "react";
import Image from "next/image";
import { DrawnCard } from "@/types";
import { useLanguage } from "@/contexts/LanguageContext";

interface CardRevealProps {
  drawnCard: DrawnCard;
  /** Staggered entrance delay in ms */
  delay?: number;
  positionLabel?: string;
  onFlipped?: () => void;
}

export function CardReveal({ drawnCard, delay = 0, positionLabel, onFlipped }: CardRevealProps) {
  const [revealed, setRevealed] = useState(false);
  const [imgError, setImgError] = useState(false);
  const { t } = useLanguage();
  const { card, position } = drawnCard;

  const label = positionLabel ?? t.positions[position];

  function handleFlip() {
    if (revealed) return;
    setRevealed(true);
    onFlipped?.();
  }

  return (
    <div
      className="flex flex-col items-center gap-3"
      style={{
        animation: `card-enter 0.5s ease both`,
        animationDelay: `${delay}ms`,
      }}
    >
      {/* Position label */}
      <span className="font-sans text-xs uppercase tracking-widest text-arcana-gold/70">
        {label}
      </span>

      {/* Card flip container */}
      <div
        className={`relative h-52 w-36 rounded-xl overflow-hidden ${!revealed ? "cursor-pointer" : ""}`}
        style={{ perspective: "800px" }}
        aria-label={revealed ? card.name : "Face-down card — click to reveal"}
        onClick={handleFlip}
      >
        {/* Hover glow ring — only when face-down */}
        {!revealed && (
          <div className="absolute inset-0 rounded-xl ring-1 ring-arcana-gold/0 hover:ring-arcana-gold/40 transition-all duration-300 hover:shadow-[0_0_18px_rgba(167,139,250,0.2)] z-10 pointer-events-none" />
        )}

        <div
          className="relative h-full w-full transition-transform duration-700"
          style={{
            transformStyle: "preserve-3d",
            transform: revealed ? "rotateY(180deg)" : "rotateY(0deg)",
          }}
        >
          {/* Card back */}
          <div
            className="absolute inset-0 flex items-center justify-center"
            style={{
              backfaceVisibility: "hidden",
              background: "radial-gradient(ellipse at 30% 30%, #2a2040 0%, #0D0D0F 70%)",
            }}
          >
            <div className="absolute inset-3 rounded-lg border border-arcana-gold/30 flex items-center justify-center">
              <span className="font-serif text-arcana-gold/60 text-3xl select-none">✦</span>
            </div>
          </div>

          {/* Card face */}
          <div
            className="absolute inset-0 bg-arcana-parchment flex items-center justify-center"
            style={{
              backfaceVisibility: "hidden",
              transform: "rotateY(180deg)",
            }}
          >
            {!imgError ? (
              <Image
                src={card.imageUrl}
                alt={card.name}
                fill
                className="object-contain"
                onError={() => setImgError(true)}
              />
            ) : (
              <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 bg-gradient-to-b from-stone-200 to-stone-300">
                <span className="text-stone-500 text-4xl font-serif select-none">
                  {card.number}
                </span>
                <span className="text-stone-600 text-xs font-sans text-center px-2">
                  {card.name}
                </span>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Card name + keywords — fade in after reveal */}
      <div
        className="text-center space-y-2 transition-opacity duration-500"
        style={{ opacity: revealed ? 1 : 0 }}
      >
        <p className="font-serif text-arcana-parchment text-xl font-bold tracking-wide">
          {card.name}
        </p>
        <div className="flex flex-wrap justify-center gap-1">
          {card.keywords.slice(0, 3).map((kw) => (
            <span
              key={kw}
              className="font-sans text-[10px] uppercase tracking-wide text-arcana-mist/70 border border-arcana-mist/20 rounded px-1.5 py-0.5"
            >
              {kw}
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}
