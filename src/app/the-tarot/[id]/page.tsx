"use client";

import { use } from "react";
import Link from "next/link";
import Image from "next/image";
import { ALL_CARDS } from "@/lib/cards";
import { useLanguage } from "@/contexts/LanguageContext";

export default function CardDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const { t, language } = useLanguage();

  const index = ALL_CARDS.findIndex((c) => c.id === id);
  const card = ALL_CARDS[index];

  if (!card) {
    return (
      <main className="min-h-screen flex items-center justify-center">
        <p className="font-sans text-arcana-mist">{t.learn.notFound}</p>
      </main>
    );
  }

  const sectionLabel = card.suit
    ? {
        wands: t.learn.suitWands,
        cups: t.learn.suitCups,
        swords: t.learn.suitSwords,
        pentacles: t.learn.suitPentacles,
      }[card.suit]
    : t.learn.majorArcana;

  const prev = index > 0 ? ALL_CARDS[index - 1] : null;
  const next = index < ALL_CARDS.length - 1 ? ALL_CARDS[index + 1] : null;

  return (
    <main className="min-h-screen px-6 py-16 max-w-3xl mx-auto">
      {/* Back link */}
      <Link
        href="/the-tarot"
        className="font-sans text-arcana-mist/60 text-sm hover:text-arcana-mist transition-colors mb-10 inline-block"
      >
        {t.learn.back}
      </Link>

      <div className="flex flex-col sm:flex-row gap-10 items-start">
        {/* Card image */}
        <div className="relative h-72 w-48 rounded-xl overflow-hidden shrink-0 border border-arcana-gold/10 mx-auto sm:mx-0">
          <Image src={card.imageUrl} alt={card.name} fill className="object-contain" />
        </div>

        {/* Card info */}
        <div className="flex flex-col gap-5 flex-1">
          <div className="space-y-1">
            <p className="font-sans text-arcana-gold/50 text-xs uppercase tracking-widest">
              {card.number} — {sectionLabel}
            </p>
            <h1 className="font-serif text-4xl text-arcana-parchment">{card.name}</h1>
          </div>

          <p className="font-sans text-arcana-parchment/80 text-sm leading-relaxed">
            {card.description[language]}
          </p>

          {/* Keywords */}
          <div className="space-y-2">
            <p className="font-sans text-arcana-gold/60 text-xs uppercase tracking-widest">
              {t.learn.keywords}
            </p>
            <div className="flex flex-wrap gap-2">
              {card.keywords.map((kw) => (
                <span
                  key={kw}
                  className="font-sans text-xs text-arcana-mist border border-arcana-mist/20 rounded px-2 py-1"
                >
                  {kw}
                </span>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Prev / Next navigation */}
      <div className="flex justify-between mt-14 pt-6 border-t border-arcana-gold/10">
        {prev ? (
          <Link
            href={`/the-tarot/${prev.id}`}
            className="font-sans text-arcana-mist/60 text-sm hover:text-arcana-mist transition-colors"
          >
            ← {prev.name}
          </Link>
        ) : <span />}
        {next ? (
          <Link
            href={`/the-tarot/${next.id}`}
            className="font-sans text-arcana-mist/60 text-sm hover:text-arcana-mist transition-colors"
          >
            {next.name} →
          </Link>
        ) : <span />}
      </div>
    </main>
  );
}
