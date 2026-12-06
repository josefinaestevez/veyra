"use client";

import { createContext, useCallback, useContext, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { Language, Translations, translations } from "@/lib/translations";
import { languageCookie } from "@/lib/language";

interface LanguageContextValue {
  language: Language;
  setLanguage: (lang: Language) => void;
  t: Translations;
}

const LanguageContext = createContext<LanguageContextValue | null>(null);

/**
 * `initialLanguage` is what the server rendered the page in (the saved choice,
 * else the browser's), so the first paint is already in the right language.
 * Choosing another one saves it in a cookie, which the server reads next time.
 */
export function LanguageProvider({
  initialLanguage,
  children,
}: {
  initialLanguage: Language;
  children: React.ReactNode;
}) {
  const router = useRouter();
  const [language, setLanguageState] = useState(initialLanguage);

  const setLanguage = useCallback(
    (next: Language) => {
      document.cookie = languageCookie(next);
      document.documentElement.lang = next;
      setLanguageState(next);
      // The page title and description come from the server: render them again.
      router.refresh();
    },
    [router],
  );

  const value = useMemo(() => ({ language, setLanguage, t: translations[language] }), [language, setLanguage]);

  return <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>;
}

export function useLanguage(): LanguageContextValue {
  const ctx = useContext(LanguageContext);
  if (!ctx) throw new Error("useLanguage must be used inside <LanguageProvider>");
  return ctx;
}
