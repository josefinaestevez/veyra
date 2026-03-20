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
  // Hidden for MVP – can be reintroduced later
  // {
  //   key: "find" as const,
  //   icon: "✦",
  //   labelKey: "findOneLabel" as const,
  //   descKey: "findOneDesc" as const,
  // },
  // {
  //   key: "explore" as const,
  //   icon: "◇",
  //   labelKey: "exploreLabel" as const,
  //   descKey: "exploreDesc" as const,
  // },
  // {
  //   key: "quick" as const,
  //   icon: "◈",
  //   labelKey: "quickLabel" as const,
  //   descKey: "quickDesc" as const,
  // },
];

export function IntentionMenu({ onOwnQuestion, onFindOne, onExplore, onBlind, onQuick, deckFilter, onSetDeckFilter }: IntentionMenuProps) {
  const { t } = useLanguage();
  const handlers = { own: onOwnQuestion, find: onFindOne, explore: onExplore, blind: onBlind, quick: onQuick };

  return (
    <div className="w-full max-w-2xl mx-auto space-y-6">
      <div className="space-y-1 text-center">
        <p className="font-sans text-arcana-mist/60 text-sm">{t.intention.introLine1}</p>
        <p className="font-sans text-arcana-mist/60 text-sm">{t.intention.introLine2}</p>
      </div>

      <h2 className="font-serif text-3xl text-arcana-parchment text-center">
        {t.intention.title}
      </h2>

      {/* Hidden for MVP – deck selection may be reintroduced later */}
      {/* <div className="flex items-center justify-start gap-3">
        <button
          role="switch"
          aria-checked={deckFilter === "major"}
          onClick={() => onSetDeckFilter(deckFilter === "major" ? "full" : "major")}
          className="flex items-center gap-2 group"
        >
          <span className={`relative inline-flex h-5 w-9 shrink-0 rounded-full border transition-colors ${
            deckFilter === "major" ? "border-arcana-gold/50 bg-arcana-gold/20" : "border-arcana-gold/20 bg-white/5"
          }`}>
            <span className={`inline-block h-3.5 w-3.5 rounded-full bg-arcana-gold transition-transform self-center mx-0.5 ${
              deckFilter === "major" ? "translate-x-4" : "translate-x-0"
            }`} />
          </span>
          <span className="relative font-sans text-xs text-arcana-mist/40 group-hover:text-arcana-mist/60 transition-colors whitespace-nowrap">
            <span className={deckFilter === "major" ? "invisible" : "visible"}>{t.intention.deckFull}</span>
            <span className={`absolute inset-0 ${deckFilter === "major" ? "visible" : "invisible"}`}>{t.intention.deckMajor}</span>
          </span>
        </button>
      </div> */}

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
