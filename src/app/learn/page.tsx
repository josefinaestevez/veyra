"use client";

import Link from "next/link";
import Image from "next/image";
import { MAJOR_ARCANA } from "@/constants/majorArcana";
import { useLanguage } from "@/contexts/LanguageContext";

export default function LearnPage() {
  const { t } = useLanguage();

  return (
    <main className="min-h-screen px-6 py-16 max-w-6xl mx-auto">
      {/* Header */}
      <div className="text-center mb-14 space-y-3">
        <p className="font-sans text-arcana-gold/60 text-xs uppercase tracking-widest">
          {t.learn.subtitle}
        </p>
        <h1 className="font-serif text-5xl text-arcana-parchment">{t.learn.title}</h1>
      </div>

      {/* Card grid */}
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4">
        {MAJOR_ARCANA.map((card) => (
          <Link
            key={card.id}
            href={`/learn/${card.id}`}
            className="group flex flex-col items-center gap-3 border border-arcana-gold/10 rounded-xl p-4 bg-white/[0.02] hover:border-arcana-gold/30 hover:bg-white/[0.04] transition-all"
          >
            {/* Card image */}
            <div className="relative h-36 w-24 rounded-lg overflow-hidden">
              <Image
                src={card.imageUrl}
                alt={card.name}
                fill
                className="object-contain"
              />
            </div>

            {/* Number + name */}
            <div className="text-center space-y-0.5">
              <p className="font-sans text-arcana-gold/40 text-[10px] uppercase tracking-widest">
                {card.number}
              </p>
              <p className="font-serif text-arcana-parchment text-sm group-hover:text-arcana-gold transition-colors">
                {card.name}
              </p>
            </div>
          </Link>
        ))}
      </div>
    </main>
  );
}
