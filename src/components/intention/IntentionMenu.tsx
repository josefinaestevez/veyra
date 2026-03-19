import { useLanguage } from "@/contexts/LanguageContext";
import { DeckFilter } from "@/types";

interface IntentionMenuProps {
  onOwnQuestion: () => void;
  onFindOne: () => void;
  onExplore: () => void;
  onBlind: () => void;
  onQuick: () => void;
  deckFilter: DeckFilter;
  onSetDeckFilter: (filter: DeckFilter) => void;
}

const OPTIONS = [
  {
    key: "own" as const,
    icon: "✎",
    labelKey: "ownQuestionLabel" as const,
    descKey: "ownQuestionDesc" as const,
  },
  {
    key: "find" as const,
    icon: "✦",
    labelKey: "findOneLabel" as const,
    descKey: "findOneDesc" as const,
  },
  {
    key: "explore" as const,
    icon: "◇",
    labelKey: "exploreLabel" as const,
    descKey: "exploreDesc" as const,
  },
  {
    key: "blind" as const,
    icon: "◎",
    labelKey: "blindLabel" as const,
    descKey: "blindDesc" as const,
  },
  {
    key: "quick" as const,
    icon: "◈",
    labelKey: "quickLabel" as const,
    descKey: "quickDesc" as const,
  },
];

export function IntentionMenu({ onOwnQuestion, onFindOne, onExplore, onBlind, onQuick, deckFilter, onSetDeckFilter }: IntentionMenuProps) {
  const { t } = useLanguage();
  const handlers = { own: onOwnQuestion, find: onFindOne, explore: onExplore, blind: onBlind, quick: onQuick };

  return (
    <div className="w-full max-w-2xl mx-auto space-y-6">
      <h2 className="font-serif text-3xl text-arcana-parchment text-center">
        {t.intention.title}
      </h2>

      <div className="flex items-center justify-center gap-1">
        {(["full", "major"] as DeckFilter[]).map((f) => (
          <button
            key={f}
            onClick={() => onSetDeckFilter(f)}
            className={`font-sans text-xs px-3 py-1.5 rounded-full border transition-all ${
              deckFilter === f
                ? "border-arcana-gold/50 text-arcana-gold bg-arcana-gold/10"
                : "border-arcana-gold/15 text-arcana-mist/40 hover:text-arcana-mist/60"
            }`}
          >
            {f === "full" ? t.intention.deckFull : t.intention.deckMajor}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 gap-4">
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
