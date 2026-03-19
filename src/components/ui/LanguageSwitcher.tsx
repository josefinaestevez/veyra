"use client";

import { useLanguage } from "@/contexts/LanguageContext";
import { Language } from "@/lib/translations";

const LANGUAGES: { code: Language; label: string }[] = [
  { code: "en", label: "EN" },
  { code: "es", label: "ES" },
];

export function LanguageSwitcher() {
  const { language, setLanguage } = useLanguage();

  return (
    <div className="flex items-center gap-1">
      {LANGUAGES.map(({ code, label }, i) => (
        <span key={code} className="flex items-center gap-1">
          <button
            onClick={() => setLanguage(code)}
            className={`font-sans text-xs tracking-widest transition-colors ${
              language === code
                ? "text-arcana-gold"
                : "text-arcana-mist/50 hover:text-arcana-mist"
            }`}
          >
            {label}
          </button>
          {i < LANGUAGES.length - 1 && (
            <span className="text-arcana-mist/20 text-xs">|</span>
          )}
        </span>
      ))}
    </div>
  );
}
