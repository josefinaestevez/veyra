"use client";

import { Card, Disclosure } from "@josefinaestevez/ui";
import { useLanguage } from "@/contexts/LanguageContext";
import { paragraphs } from "@/lib/reading-text";
import { cardName } from "@/lib/cards";
import { CardInterpretation, DrawnCard } from "@/types";

interface LongInterpretationsProps {
  drawnCards: DrawnCard[];
  /** May lack `long` text: older saved readings were stored without it. */
  interpretations?: Partial<CardInterpretation>[];
  /** Grid classes, matching the card grid above. */
  gridClassName: string;
}

/**
 * The "Reflect deeper" disclosure with each card's long interpretation.
 * Shared by the live result and saved journal entries; renders nothing when
 * no card has long text.
 */
export function LongInterpretations({ drawnCards, interpretations = [], gridClassName }: LongInterpretationsProps) {
  const { t, language } = useLanguage();
  const cards = drawnCards.map(({ card }, i) => ({ card, paras: paragraphs(interpretations[i]?.long) }));

  if (cards.every(({ paras }) => paras.length === 0)) return null;

  return (
    <Disclosure
      className="group -mt-4 [&>summary]:mx-auto [&>summary]:flex [&>summary]:w-fit [&>summary]:px-5 [&>summary]:py-2"
      summary={
        <>
          <span className="group-open:hidden">{t.expandable.more}</span>
          <span className="hidden group-open:inline">{t.expandable.less}</span>
        </>
      }
    >
      <div className={gridClassName}>
        {cards.map(({ card, paras }) =>
          paras.length === 0 ? (
            // Keeps the other cards in their columns, under their own card.
            <div key={card.id} aria-hidden="true" className="hidden md:block" />
          ) : (
            <Card
              key={card.id}
              variant="muted"
              title={cardName(card, language)}
              headingLevel={2}
              className="space-y-2 text-center"
            >
              {paras.map((para, j) => (
                <p key={j} className="text-text/70">
                  {para}
                </p>
              ))}
            </Card>
          )
        )}
      </div>
    </Disclosure>
  );
}
