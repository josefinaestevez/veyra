"use client";

import Image from "next/image";
import { useLanguage } from "@/contexts/LanguageContext";
import { cardKeywords, cardName } from "@/lib/cards";
import { Card } from "@/types";

/**
 * Card text in the reader's language, for server-rendered pages (the
 * language is only known in the browser).
 */

export function CardName({ card }: { card: Card }) {
  const { language } = useLanguage();
  return <>{cardName(card, language)}</>;
}

/** The card image, with its name as alt text. `sizes` is the width it is shown at, e.g. "128px". */
export function CardImage({ card, sizes, className }: { card: Card; sizes: string; className?: string }) {
  const { language } = useLanguage();
  return <Image src={card.imageUrl} alt={cardName(card, language)} fill sizes={sizes} className={className} />;
}

/** One chip per keyword. */
export function CardKeywords({ card, className }: { card: Card; className?: string }) {
  const { language } = useLanguage();
  return (
    <>
      {cardKeywords(card, language).map((kw) => (
        <span key={kw} className={className}>
          {kw}
        </span>
      ))}
    </>
  );
}
