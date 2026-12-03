import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import { notFound } from "next/navigation";
import { ALL_CARDS } from "@/lib/cards";
import { translations } from "@/lib/translations";
import { CardDetailDescription } from "./CardDetailDescription";

const t = translations.en;

const SUIT_LABELS: Record<string, string> = {
  wands: t.learn.suitWands,
  cups: t.learn.suitCups,
  swords: t.learn.suitSwords,
  pentacles: t.learn.suitPentacles,
};

export function generateStaticParams() {
  return ALL_CARDS.map((card) => ({ id: card.id }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}): Promise<Metadata> {
  const { id } = await params;
  const card = ALL_CARDS.find((c) => c.id === id);
  if (!card) return {};
  const description = card.description.en.slice(0, 160);
  return {
    title: `${card.name} — Tarot Card | Veyra`,
    description,
    openGraph: { title: `${card.name} — Tarot Card`, description },
    twitter: { title: `${card.name} — Tarot Card`, description },
  };
}

export default async function CardDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const index = ALL_CARDS.findIndex((c) => c.id === id);
  const card = ALL_CARDS[index];

  if (!card) notFound();

  const sectionLabel = card.suit ? SUIT_LABELS[card.suit] : t.learn.majorArcana;
  const prev = index > 0 ? ALL_CARDS[index - 1] : null;
  const next = index < ALL_CARDS.length - 1 ? ALL_CARDS[index + 1] : null;

  return (
    <main className="min-h-screen px-6 py-16 max-w-3xl mx-auto">
      <Link
        href="/the-tarot"
        className="font-sans text-arcana-mist/60 text-sm hover:text-arcana-mist transition-colors mb-10 inline-block"
      >
        {t.learn.back}
      </Link>

      <div className="flex flex-col sm:flex-row gap-10 items-start">
        {/* Card image */}
        <div className="relative h-72 w-48 rounded-xl overflow-hidden shrink-0 border border-arcana-accent/10 mx-auto sm:mx-0">
          <Image src={card.imageUrl} alt={card.name} fill className="object-contain" />
        </div>

        {/* Card info */}
        <div className="flex flex-col gap-5 flex-1">
          <div className="space-y-1">
            <p className="font-sans text-arcana-accent/50 text-xs uppercase tracking-widest">
              {card.number} — {sectionLabel}
            </p>
            <h1 className="font-serif text-4xl text-arcana-parchment">{card.name}</h1>
          </div>

          {/* Language-aware description — client component */}
          <CardDetailDescription card={card} />

          {/* Keywords */}
          <div className="space-y-2">
            <p className="font-sans text-arcana-accent/60 text-xs uppercase tracking-widest">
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
      <div className="flex justify-between mt-14 pt-6 border-t border-arcana-accent/10">
        {prev ? (
          <Link
            href={`/the-tarot/${prev.id}`}
            className="font-sans text-arcana-mist/60 text-sm hover:text-arcana-mist transition-colors"
          >
            ← {prev.name}
          </Link>
        ) : (
          <span />
        )}
        {next ? (
          <Link
            href={`/the-tarot/${next.id}`}
            className="font-sans text-arcana-mist/60 text-sm hover:text-arcana-mist transition-colors"
          >
            {next.name} →
          </Link>
        ) : (
          <span />
        )}
      </div>
    </main>
  );
}
