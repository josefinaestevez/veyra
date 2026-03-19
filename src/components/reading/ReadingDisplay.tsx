import Image from "next/image";
import { DrawnCard, ReadingResponse } from "@/types";
import { ReflectionQuestions } from "./ReflectionQuestions";
import { Button } from "@/components/ui/Button";
import { ExpandableText } from "@/components/ui/ExpandableText";

interface ReadingDisplayProps {
  reading: ReadingResponse;
  drawnCards: DrawnCard[];
  onReset: () => void;
}

const POSITION_LABELS: Record<string, string> = {
  past: "Past",
  present: "Present",
  future: "Future",
};

export function ReadingDisplay({ reading, drawnCards, onReset }: ReadingDisplayProps) {
  const { interpretations } = reading;

  return (
    <article className="w-full max-w-6xl mx-auto px-4 py-10 space-y-14">

      {/* Title + summary */}
      <header className="text-center space-y-4 max-w-2xl mx-auto">
        <h1 className="font-serif text-4xl text-arcana-parchment">
          {reading.title}
        </h1>
        <p className="font-sans text-arcana-gold/80 text-base leading-relaxed">
          {reading.summary}
        </p>
      </header>

      {/* 3-column card interpretations */}
      <section className="grid grid-cols-1 md:grid-cols-3 gap-8">
        {drawnCards.map((drawnCard, i) => (
          <div
            key={drawnCard.card.id}
            className="flex flex-col items-center gap-4 border border-arcana-gold/10 rounded-xl p-6 bg-white/[0.02]"
          >
            {/* Card image */}
            <div className="relative h-48 w-32 rounded-lg overflow-hidden shrink-0">
              <Image
                src={drawnCard.card.imageUrl}
                alt={drawnCard.card.name}
                fill
                className="object-contain"
              />
            </div>

            {/* Position + name */}
            <div className="text-center space-y-1">
              <p className="font-sans text-xs uppercase tracking-widest text-arcana-gold/60">
                {POSITION_LABELS[drawnCard.position]}
              </p>
              <p className="font-serif text-arcana-parchment text-lg font-bold">
                {drawnCard.card.name}
              </p>
            </div>

            {/* Interpretation — short by default, full on expand */}
            {interpretations[i] && (
              <ExpandableText
                short={interpretations[i].short}
                long={interpretations[i].long}
              />
            )}
          </div>
        ))}
      </section>

      {/* Reflection + Actions */}
      <section className="grid grid-cols-1 md:grid-cols-2 gap-10 max-w-4xl mx-auto">
        <ReflectionQuestions questions={reading.reflection_questions} />

        <div className="space-y-3">
          <h3 className="font-serif text-arcana-gold text-lg">Gentle Next Steps</h3>
          <ol className="space-y-3">
            {reading.actions.map((action, i) => (
              <li key={i} className="flex gap-3 items-start">
                <span className="font-sans text-arcana-gold/60 text-sm mt-0.5 shrink-0">
                  {i + 1}.
                </span>
                <p className="font-sans text-arcana-parchment/80 text-sm leading-relaxed">
                  {action}
                </p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* Closing */}
      <footer className="text-center border-t border-arcana-gold/20 pt-8 space-y-4">
        <p className="font-serif text-arcana-mist text-base italic">
          &ldquo;{reading.closing}&rdquo;
        </p>
        <Button variant="ghost" onClick={onReset}>
          Start a New Reading
        </Button>
      </footer>
    </article>
  );
}
