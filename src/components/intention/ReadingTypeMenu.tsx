import { useLanguage } from "@/contexts/LanguageContext";
import { READING_TYPES, type ReadingType } from "@/lib/spreads";
import { SpreadGlyph } from "./SpreadGlyph";

interface ReadingTypeMenuProps {
  onChoose: (type: ReadingType) => void;
}

/** The first step of a reading: what kind of reading, which sets the number of cards and the deck. */
export function ReadingTypeMenu({ onChoose }: ReadingTypeMenuProps) {
  const { t } = useLanguage();

  return (
    <div className="w-full max-w-2xl mx-auto space-y-6">
      <div className="space-y-1 text-center">
        <p className="font-text text-text-muted text-sm">{t.intention.introLine1}</p>
        <p className="font-text text-text-muted text-sm">{t.intention.introLine2}</p>
      </div>

      <h1 className="font-display text-3xl text-text text-center">{t.intention.title}</h1>

      <div className="grid grid-cols-2 gap-3">
        {READING_TYPES.map((type) => {
          const { label, desc, meta } = t.intention.types[type];
          return (
            <button
              key={type}
              type="button"
              onClick={() => onChoose(type)}
              className="group flex flex-col gap-3 rounded-2xl border border-accent/20 bg-white/[0.025] p-3 pb-4 text-left transition-colors hover:border-accent/50 hover:bg-white/[0.05] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
            >
              <SpreadGlyph type={type} />
              <span className="flex flex-col gap-1 px-1">
                <span className="font-display text-xl leading-tight text-text group-hover:text-accent transition-colors">
                  {label}
                </span>
                <span className="font-text text-sm leading-snug text-text-secondary">{desc}</span>
                <span className="mt-0.5 font-text text-xs text-accent">{meta}</span>
              </span>
            </button>
          );
        })}
      </div>

      <p className="font-text text-text-muted text-sm text-center">{t.intention.notSure}</p>
    </div>
  );
}
