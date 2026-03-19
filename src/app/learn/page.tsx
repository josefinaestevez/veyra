"use client";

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
          href={`/learn/${card.id}`}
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
  const { t } = useLanguage();

  const sections = [
    { label: t.learn.majorArcana, cards: MAJOR_ARCANA },
    { label: t.learn.suitWands, cards: WANDS },
    { label: t.learn.suitCups, cards: CUPS },
    { label: t.learn.suitSwords, cards: SWORDS },
    { label: t.learn.suitPentacles, cards: PENTACLES },
  ];

  return (
    <main className="min-h-screen px-6 py-16 max-w-7xl mx-auto">
      {/* Header */}
      <div className="text-center mb-14 space-y-3">
        <p className="font-sans text-arcana-gold/60 text-xs uppercase tracking-widest">
          {t.learn.subtitle}
        </p>
        <h1 className="font-serif text-5xl text-arcana-parchment">{t.learn.title}</h1>
      </div>

      {/* Sections */}
      <div className="space-y-14">
        {sections.map(({ label, cards }) => (
          <section key={label}>
            <h2 className="font-serif text-2xl text-arcana-gold/80 mb-6 pb-3 border-b border-arcana-gold/10">
              {label}
            </h2>
            <CardGrid cards={cards} />
          </section>
        ))}
      </div>
    </main>
  );
}
