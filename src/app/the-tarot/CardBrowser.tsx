"use client";

import { useState, useMemo } from "react";
import Link from "next/link";
import Image from "next/image";
import { cardVariants, inputVariants } from "@josefinaestevez/ui";
import { useLanguage } from "@/contexts/LanguageContext";
import { cardKeywords, cardName, searchText } from "@/lib/cards";
import { cardDescriptionText } from "@/lib/cardDescriptions";
import { Card } from "@/types";

interface Section {
  key: string;
  cards: Card[];
}

function CardGrid({ cards }: { cards: Card[] }) {
  const { language } = useLanguage();
  return (
    <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-7 gap-3">
      {cards.map((card) => (
        <Link
          key={card.id}
          href={`/the-tarot/${card.id}`}
          className={cardVariants({
            variant: "muted",
            className:
              "group flex flex-col items-center gap-3 p-3 sm:p-3 hover:border-arcana-accent/30 hover:bg-white/[0.04] transition-all",
          })}
        >
          <div className="relative h-32 w-20 rounded-lg overflow-hidden">
            <Image src={card.imageUrl} alt={cardName(card, language)} fill sizes="80px" className="object-contain" />
          </div>
          <div className="text-center space-y-0.5">
            <p className="font-sans text-arcana-accent text-[10px] uppercase tracking-widest">{card.number}</p>
            <p className="font-serif text-arcana-parchment text-xs group-hover:text-arcana-accent transition-colors leading-snug">
              {cardName(card, language)}
            </p>
          </div>
        </Link>
      ))}
    </div>
  );
}

export function CardBrowser({ sections }: { sections: Section[] }) {
  const { t, language } = useLanguage();
  const [query, setQuery] = useState("");

  const sectionLabels: Record<string, string> = {
    major: t.learn.majorArcana,
    wands: t.learn.suitWands,
    cups: t.learn.suitCups,
    swords: t.learn.suitSwords,
    pentacles: t.learn.suitPentacles,
  };

  const q = searchText(query).trim();
  const isSearching = q.length > 0;

  const filteredSections = useMemo(() => {
    return sections
      .map(({ key, cards }) => ({
        key,
        label: sectionLabels[key],
        cards: isSearching
          ? cards.filter(
              (c) =>
                searchText(cardName(c, language)).includes(q) ||
                cardKeywords(c, language).some((kw) => searchText(kw).includes(q)) ||
                searchText(cardDescriptionText(c, language)).includes(q)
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
        <p className="font-sans text-arcana-accent text-xs uppercase tracking-widest">{t.learn.subtitle}</p>
        <h1 className="font-serif text-5xl text-arcana-parchment">{t.learn.title}</h1>
      </div>

      {/* Search */}
      <div className="max-w-sm mx-auto mb-14">
        <input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder={t.learn.searchPlaceholder}
          className={inputVariants({ className: "rounded-xl" })}
        />
      </div>

      {/* Sections */}
      {filteredSections.length > 0 ? (
        <div className="space-y-14">
          {filteredSections.map(({ key, label, cards }) => (
            <section key={key}>
              {!isSearching && (
                <h2 className="font-serif text-2xl text-arcana-accent mb-6 pb-3 border-b border-arcana-accent/10">
                  {label}
                </h2>
              )}
              <CardGrid cards={cards} />
            </section>
          ))}
        </div>
      ) : (
        <p className="text-center font-sans text-arcana-muted text-sm">{t.learn.searchEmpty}</p>
      )}
    </main>
  );
}
