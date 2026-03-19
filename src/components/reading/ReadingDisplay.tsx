import { ReadingResponse } from "@/types";
import { ReflectionQuestions } from "./ReflectionQuestions";
import { Button } from "@/components/ui/Button";

interface ReadingDisplayProps {
  reading: ReadingResponse;
  onReset: () => void;
}

/**
 * Renders the complete reading response:
 * title → summary → interpretation → reflection questions → actions → closing
 */
export function ReadingDisplay({ reading, onReset }: ReadingDisplayProps) {
  // Split interpretation paragraphs on double newline
  const paragraphs = reading.interpretation
    .split("\n\n")
    .map((p) => p.trim())
    .filter(Boolean);

  return (
    <article className="w-full max-w-2xl mx-auto space-y-10">
      {/* Header */}
      <header className="text-center space-y-3">
        <h1 className="font-serif text-3xl text-arcana-parchment">
          {reading.title}
        </h1>
        <p className="font-sans text-arcana-gold/80 text-base leading-relaxed border-l-2 border-arcana-gold pl-4 text-left">
          {reading.summary}
        </p>
      </header>

      {/* Interpretation */}
      <section className="space-y-4">
        <h2 className="font-serif text-arcana-gold text-xl">The Reading</h2>
        <div className="space-y-4">
          {paragraphs.map((para, i) => (
            <p
              key={i}
              className="font-sans text-arcana-parchment/80 text-sm leading-relaxed"
            >
              {para}
            </p>
          ))}
        </div>
      </section>

      {/* Reflection questions */}
      <section>
        <ReflectionQuestions questions={reading.reflection_questions} />
      </section>

      {/* Actions */}
      <section className="space-y-3">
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
      </section>

      {/* Closing */}
      <footer className="text-center border-t border-arcana-gold/20 pt-6 space-y-4">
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
