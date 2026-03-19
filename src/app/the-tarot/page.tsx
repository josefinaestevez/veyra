"use client";

import { useState, useMemo } from "react";
import Link from "next/link";
import Image from "next/image";
import { MAJOR_ARCANA } from "@/constants/majorArcana";
import { WANDS, CUPS, SWORDS, PENTACLES } from "@/constants/minorArcana";
import { useLanguage } from "@/contexts/LanguageContext";
import { Card } from "@/types";

function CardGrid({ cards }: { cards: Card[] }) {
  return (
    <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-7 gap-3">
      {cards.map((card) => (
        <Link
          key={card.id}
          href={`/the-tarot/${card.id}`}
          className="group flex flex-col items-center gap-3 border border-arcana-gold/10 rounded-xl p-3 bg-white/[0.02] hover:border-arcana-gold/30 hover:bg-white/[0.04] transition-all"
        >
          <div className="relative h-32 w-20 rounded-lg overflow-hidden">
            <Image src={card.imageUrl} alt={card.name} fill className="object-contain" />
          </div>
          <div className="text-center space-y-0.5">
            <p className="font-sans text-arcana-gold/40 text-[10px] uppercase tracking-widest">
              {card.number}
            </p>
            <p className="font-serif text-arcana-parchment text-xs group-hover:text-arcana-gold transition-colors leading-snug">
              {card.name}
            </p>
          </div>
        </Link>
      ))}
    </div>
  );
}

export default function LearnPage() {
  const { t, language } = useLanguage();
  const [query, setQuery] = useState("");

  const sections = [
    { label: t.learn.majorArcana, cards: MAJOR_ARCANA },
    { label: t.learn.suitWands, cards: WANDS },
    { label: t.learn.suitCups, cards: CUPS },
    { label: t.learn.suitSwords, cards: SWORDS },
    { label: t.learn.suitPentacles, cards: PENTACLES },
  ];

  const q = query.toLowerCase().trim();
  const isSearching = q.length > 0;

  const filteredSections = useMemo(() => {
    return sections
      .map(({ label, cards }) => ({
        label,
        cards: isSearching
          ? cards.filter(
              (c) =>
                c.name.toLowerCase().includes(q) ||
                c.keywords.some((kw) => kw.toLowerCase().includes(q)) ||
                c.description[language].toLowerCase().includes(q)
            )
          : cards,
      }))
      .filter(({ cards }) => cards.length > 0);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [q, language]);

  return (
    <main className="min-h-screen px-6 py-16 max-w-7xl mx-auto">
      {/* Header */}
      <div className="text-center mb-10 space-y-3">
        <p className="font-sans text-arcana-gold/60 text-xs uppercase tracking-widest">
          {t.learn.subtitle}
        </p>
        <h1 className="font-serif text-5xl text-arcana-parchment">{t.learn.title}</h1>
      </div>

      {/* Search */}
      <div className="max-w-sm mx-auto mb-14">
        <input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder={t.learn.searchPlaceholder}
          className="w-full bg-transparent border border-arcana-gold/30 rounded-xl px-4 py-2.5 font-sans text-arcana-parchment text-sm placeholder:text-arcana-mist/40 focus:outline-none focus:border-arcana-gold/60 transition-colors"
        />
      </div>

      {/* Sections */}
      {filteredSections.length > 0 ? (
        <div className="space-y-14">
          {filteredSections.map(({ label, cards }) => (
            <section key={label}>
              {!isSearching && (
                <h2 className="font-serif text-2xl text-arcana-gold/80 mb-6 pb-3 border-b border-arcana-gold/10">
                  {label}
                </h2>
              )}
              <CardGrid cards={cards} />
            </section>
          ))}
        </div>
      ) : (
        <p className="text-center font-sans text-arcana-mist/50 text-sm">{t.learn.searchEmpty}</p>
      )}
    </main>
  );
}
