import type { Metadata } from "next";
import Image from "next/image";
import { LocalizedLink as Link } from "@/components/ui/LocalizedLink";
import { notFound } from "next/navigation";
import { JsonLd, breadcrumbs } from "@/components/JsonLd";
import { absoluteUrl, alternatesFor, openGraphFor, twitterFor } from "@/lib/alternates";
import { ALL_CARDS, cardKeywords, cardName } from "@/lib/cards";
import { cardDescription } from "@/lib/cardDescriptions";
import { getRequestLanguage } from "@/lib/request-language";
import { translations } from "@/lib/translations";

const SUIT_LABELS = {
  wands: "suitWands",
  cups: "suitCups",
  swords: "suitSwords",
  pentacles: "suitPentacles",
} as const;

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }): Promise<Metadata> {
  const { id } = await params;
  const card = ALL_CARDS.find((c) => c.id === id);
  if (!card) notFound();
  const language = await getRequestLanguage();
  const name = cardName(card, language);
  const description = cardDescription(card)[language].slice(0, 160);
  const { cards } = translations[language];
  const shareTitle = `${name} — ${cards.cardTitle}`;
  return {
    title: `${name} · ${cards.title}`,
    description,
    alternates: alternatesFor(`/cards/${card.id}`, language),
    openGraph: openGraphFor(`/cards/${card.id}`, language, { title: shareTitle, description }),
    twitter: twitterFor({ title: shareTitle, description }),
  };
}

// Rendered on each request, in the reader's language (no static params).
export default async function CardDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const index = ALL_CARDS.findIndex((c) => c.id === id);
  const card = ALL_CARDS[index];

  if (!card) notFound();

  const language = await getRequestLanguage();
  const text = translations[language].cards;
  const sectionLabel = card.suit ? SUIT_LABELS[card.suit] : "majorArcana";
  const prev = index > 0 ? ALL_CARDS[index - 1] : null;
  const next = index < ALL_CARDS.length - 1 ? ALL_CARDS[index + 1] : null;

  return (
    <main className="min-h-screen px-6 py-16 max-w-3xl mx-auto">
      <JsonLd
        data={breadcrumbs([
          ["Lucero Tarot", absoluteUrl("/", language)],
          [text.title, absoluteUrl("/cards", language)],
          [cardName(card, language), absoluteUrl(`/cards/${card.id}`, language)],
        ])}
      />
      <Link
        href="/cards"
        className="font-sans text-arcana-muted text-sm hover:text-arcana-mist transition-colors mb-10 inline-block"
      >
        {text.back}
      </Link>

      <div className="flex flex-col sm:flex-row gap-10 items-start">
        {/* Card image */}
        <div className="relative h-72 w-48 rounded-xl overflow-hidden shrink-0 border border-arcana-accent/10 mx-auto sm:mx-0">
          <Image src={card.imageUrl} alt={cardName(card, language)} fill sizes="192px" className="object-contain" />
        </div>

        {/* Card info */}
        <div className="flex flex-col gap-5 flex-1">
          <div className="space-y-1">
            <p className="font-sans text-arcana-accent text-xs uppercase tracking-widest">
              {card.number} — {text[sectionLabel]}
            </p>
            <h1 className="font-serif text-4xl text-arcana-parchment">{cardName(card, language)}</h1>
          </div>

          <p className="font-sans text-arcana-parchment/80 text-sm leading-relaxed">
            {cardDescription(card)[language]}
          </p>

          {/* Keywords */}
          <div className="space-y-2">
            <p className="font-sans text-arcana-accent text-xs uppercase tracking-widest">{text.keywords}</p>
            <div className="flex flex-wrap gap-2">
              {cardKeywords(card, language).map((keyword) => (
                <span
                  key={keyword}
                  className="font-sans text-xs text-arcana-mist border border-arcana-mist/20 rounded px-2 py-1"
                >
                  {keyword}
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
            href={`/cards/${prev.id}`}
            className="font-sans text-arcana-muted text-sm hover:text-arcana-mist transition-colors"
          >
            ← {cardName(prev, language)}
          </Link>
        ) : (
          <span />
        )}
        {next ? (
          <Link
            href={`/cards/${next.id}`}
            className="font-sans text-arcana-muted text-sm hover:text-arcana-mist transition-colors"
          >
            {cardName(next, language)} →
          </Link>
        ) : (
          <span />
        )}
      </div>
    </main>
  );
}
