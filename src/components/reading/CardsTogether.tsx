import { paragraphs } from "@/lib/reading-text";

interface CardsTogetherProps {
  title: string;
  /** The reading's overall interpretation; nothing is shown when it's empty (a daily card, or an older reading). */
  text: string | undefined;
}

/** How the cards of a multi-card reading speak to each other, shown after the cards. */
export function CardsTogether({ title, text }: CardsTogetherProps) {
  if (!text?.trim()) return null;
  return (
    <section aria-labelledby="cards-together" className="max-w-2xl mx-auto space-y-4">
      <h2 id="cards-together" className="font-serif text-arcana-accent text-2xl text-center">
        {title}
      </h2>
      {paragraphs(text).map((para, i) => (
        <p key={i} className="font-sans text-arcana-parchment/85 text-base leading-relaxed">
          {para}
        </p>
      ))}
    </section>
  );
}
