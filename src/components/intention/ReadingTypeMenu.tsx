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
        <p className="font-sans text-arcana-muted text-sm">{t.intention.introLine1}</p>
        <p className="font-sans text-arcana-muted text-sm">{t.intention.introLine2}</p>
      </div>

      <h1 className="font-serif text-3xl text-arcana-parchment text-center">{t.intention.title}</h1>

      <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
        {READING_TYPES.map((type) => {
          const { label, desc, meta } = t.intention.types[type];
          return (
            <button
              key={type}
              type="button"
              onClick={() => onChoose(type)}
              className="group flex flex-col gap-3 max-sm:last:odd:col-span-2 rounded-2xl border border-arcana-accent/20 bg-white/[0.025] p-3 pb-4 text-left transition-colors hover:border-arcana-accent/50 hover:bg-white/[0.05] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-arcana-accent"
            >
              <SpreadGlyph type={type} />
              <span className="flex flex-col gap-1 px-1">
                <span className="font-serif text-xl leading-tight text-arcana-parchment group-hover:text-arcana-accent transition-colors">
                  {label}
                </span>
                <span className="font-sans text-sm leading-snug text-arcana-mist">{desc}</span>
                <span className="mt-0.5 font-sans text-xs text-arcana-accent">{meta}</span>
              </span>
            </button>
          );
        })}
      </div>

      <p className="font-sans text-arcana-muted text-sm text-center">{t.intention.notSure}</p>
    </div>
  );
}
