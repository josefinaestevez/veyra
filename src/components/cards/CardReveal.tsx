"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { DrawnCard } from "@/types";
import { useLanguage } from "@/contexts/LanguageContext";
import { cardKeywords, cardName } from "@/lib/cards";

interface CardRevealProps {
  drawnCard: DrawnCard;
  /** Staggered entrance delay in ms */
  delay?: number;
  positionLabel?: string;
  onFlipped?: () => void;
  /** Set to control the card from outside (a step's Turn over button); otherwise it turns itself over when pressed. */
  revealed?: boolean;
}

export function CardReveal({ drawnCard, delay = 0, positionLabel, onFlipped, revealed: controlled }: CardRevealProps) {
  const [ownRevealed, setRevealed] = useState(false);
  const revealed = controlled ?? ownRevealed;
  const [imgError, setImgError] = useState(false);
  const { t, language } = useLanguage();
  const { card, position } = drawnCard;
  const name = cardName(card, language);

  const label = positionLabel ?? t.positions[position];
  const cardRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  // Set when the flip button had focus, so focus can stay on the card after
  // the button is removed instead of falling back to the page.
  const keepFocus = useRef(false);

  useEffect(() => {
    if (revealed && keepFocus.current) {
      keepFocus.current = false;
      cardRef.current?.focus();
    }
  }, [revealed]);

  function handleFlip(e: React.MouseEvent) {
    if (revealed) return;
    // Also when nothing has focus after a non-pointer activation (detail 0):
    // some screen readers press buttons without focusing them. A mouse click
    // in Safari also leaves focus on the body, and should not move it.
    const active = document.activeElement;
    const nothingFocused = active === null || active === document.body;
    keepFocus.current = active === buttonRef.current || (nothingFocused && e.detail === 0);
    setRevealed(true);
    onFlipped?.();
  }

  return (
    <div
      className="flex flex-col items-center gap-3 motion-safe:animate-card-enter"
      style={{ animationDelay: `${delay}ms` }}
    >
      {/* Position label */}
      <span className="font-sans text-xs uppercase tracking-widest text-arcana-accent">{label}</span>

      {/* Card flip container. Once revealed it is an image that can hold
          focus (moved here from the flip button) but is not a tab stop. */}
      <div
        ref={cardRef}
        className="relative h-52 w-36 rounded-xl overflow-hidden outline-none focus-visible:ring-2 focus-visible:ring-arcana-accent"
        style={{ perspective: "800px" }}
        role={revealed ? "img" : undefined}
        aria-label={revealed ? `${label}: ${name}` : undefined}
        tabIndex={revealed ? -1 : undefined}
      >
        {/* Face-down: the whole card is a button, with a hover and focus glow */}
        {!revealed && (
          <button
            ref={buttonRef}
            type="button"
            onClick={handleFlip}
            aria-label={`${label}: ${t.cardReveal.faceDown}`}
            className="absolute inset-0 z-10 cursor-pointer rounded-xl ring-1 ring-inset ring-arcana-accent/0 outline-none transition-all duration-300 hover:ring-arcana-accent/40 hover:shadow-[0_0_18px_rgba(167,139,250,0.2)] focus-visible:ring-2 focus-visible:ring-arcana-accent motion-reduce:transition-none"
          />
        )}

        {/* Hidden from assistive tech: the button or the container names the card,
            and the face must not give the card away before it is revealed. */}
        <div
          aria-hidden
          className="relative h-full w-full transition-transform duration-700 motion-reduce:transition-none"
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
            <div className="absolute inset-3 rounded-lg border border-arcana-accent/30 flex items-center justify-center">
              <span aria-hidden="true" className="font-serif text-arcana-accent/60 text-3xl select-none">
                ✦
              </span>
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
                alt={name}
                fill
                sizes="144px"
                className="object-contain"
                onError={() => setImgError(true)}
              />
            ) : (
              <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 bg-gradient-to-b from-stone-200 to-stone-300">
                <span className="text-stone-500 text-4xl font-serif select-none">{card.number}</span>
                <span className="text-stone-600 text-xs font-sans text-center px-2">{name}</span>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Card name + keywords — fade in after reveal */}
      <div
        className="text-center space-y-2 transition-opacity duration-500 motion-reduce:transition-none"
        style={{ opacity: revealed ? 1 : 0 }}
        aria-hidden={!revealed}
      >
        {/* The revealed card's image already carries the name */}
        <p aria-hidden className="font-serif text-arcana-parchment text-xl font-bold tracking-wide">
          {name}
        </p>
        <div className="flex flex-wrap justify-center gap-1">
          {cardKeywords(card, language)
            .slice(0, 3)
            .map((kw) => (
              <span
                key={kw}
                className="font-sans text-[10px] uppercase tracking-wide text-arcana-muted border border-arcana-mist/20 rounded px-1.5 py-0.5"
              >
                {kw}
              </span>
            ))}
        </div>
      </div>
    </div>
  );
}
