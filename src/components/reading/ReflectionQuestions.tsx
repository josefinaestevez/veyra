interface ReflectionQuestionsProps {
  questions: string[];
}

export function ReflectionQuestions({ questions }: ReflectionQuestionsProps) {
  return (
    <div className="space-y-2">
      <h3 className="font-serif text-arcana-gold text-lg">
        Questions for Reflection
      </h3>
      <ol className="space-y-3">
        {questions.map((q, i) => (
          <li key={i} className="flex gap-3 items-start">
            <span className="font-sans text-arcana-gold/60 text-sm mt-0.5 shrink-0">
              {i + 1}.
            </span>
            <p className="font-sans text-arcana-parchment/80 text-sm leading-relaxed border-l border-arcana-gold/30 pl-3">
              {q}
            </p>
          </li>
        ))}
      </ol>
    </div>
  );
}
