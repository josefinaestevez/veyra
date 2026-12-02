import { useLanguage } from "@/contexts/LanguageContext";

interface IntentionMenuProps {
  onOwnQuestion: () => void;
  onFindOne: () => void;
  onExplore: () => void;
  onBlind: () => void;
  onQuick: () => void;
}

const OPTIONS = [
  {
    key: "blind" as const,
    icon: "◎",
    labelKey: "blindLabel" as const,
    descKey: "blindDesc" as const,
  },
  {
    key: "own" as const,
    icon: "✎",
    labelKey: "ownQuestionLabel" as const,
    descKey: "ownQuestionDesc" as const,
  },
];

export function IntentionMenu({ onOwnQuestion, onFindOne, onExplore, onBlind, onQuick }: IntentionMenuProps) {
  const { t } = useLanguage();
  const handlers = { own: onOwnQuestion, find: onFindOne, explore: onExplore, blind: onBlind, quick: onQuick };

  return (
    <div className="w-full max-w-2xl mx-auto space-y-4">
      <div className="space-y-1 text-center">
        <p className="font-sans text-arcana-mist/60 text-sm">{t.intention.introLine1}</p>
        <p className="font-sans text-arcana-mist/60 text-sm">{t.intention.introLine2}</p>
      </div>

      <h2 className="font-serif text-3xl text-arcana-parchment text-center">
        {t.intention.title}
      </h2>

      <div className="grid grid-cols-1 gap-3">
        {OPTIONS.map(({ key, icon, labelKey, descKey }) => (
          <button
            key={key}
            onClick={handlers[key]}
            className="flex items-start gap-5 text-left border border-arcana-gold/15 rounded-xl p-5 bg-white/[0.02] hover:border-arcana-gold/40 hover:bg-white/[0.05] transition-all group"
          >
            <span className="font-serif text-arcana-gold/50 text-2xl mt-0.5 group-hover:text-arcana-gold transition-colors select-none">
              {icon}
            </span>
            <div className="space-y-1">
              <p className="font-serif text-arcana-parchment text-lg group-hover:text-arcana-gold transition-colors">
                {t.intention[labelKey]}
              </p>
              <p className="font-sans text-arcana-mist/70 text-sm leading-relaxed">
                {t.intention[descKey]}
              </p>
            </div>
          </button>
        ))}
      </div>
    </div>
  );
}
