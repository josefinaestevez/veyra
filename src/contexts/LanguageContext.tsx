"use client";

import { createContext, useContext, useEffect, useState } from "react";
import { Language, Translations, translations } from "@/lib/translations";

const STORAGE_KEY = "veyra-language";

interface LanguageContextValue {
  language: Language;
  setLanguage: (lang: Language) => void;
  t: Translations;
}

const LanguageContext = createContext<LanguageContextValue | null>(null);

function detectLanguage(): Language {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored === "en" || stored === "es") return stored;
    const browser = navigator.language.slice(0, 2).toLowerCase();
    if (browser === "es") return "es";
  } catch {
    // localStorage unavailable (SSR guard)
  }
  return "en";
}

export function LanguageProvider({ children }: { children: React.ReactNode }) {
  const [language, setLanguageState] = useState<Language>("en");

  // Detect on mount (client only)
  useEffect(() => {
    setLanguageState(detectLanguage());
  }, []);

  function setLanguage(lang: Language) {
    try {
      localStorage.setItem(STORAGE_KEY, lang);
    } catch {}
    setLanguageState(lang);
  }

  return (
    <LanguageContext.Provider
      value={{ language, setLanguage, t: translations[language] }}
    >
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage(): LanguageContextValue {
  const ctx = useContext(LanguageContext);
  if (!ctx) throw new Error("useLanguage must be used inside <LanguageProvider>");
  return ctx;
}
