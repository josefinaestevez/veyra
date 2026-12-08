"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useOptimistic, useTransition } from "react";
import { usePathname, useRouter } from "next/navigation";
import { Language, Translations, translations } from "@/lib/translations";
import { LANGUAGE_COOKIE, languageCookie, parseLanguage } from "@/lib/language";

interface LanguageContextValue {
  /** The language the page is rendered in. */
  language: Language;
  /** The language just chosen, shown by the switcher while the page is rendered again. */
  selectedLanguage: Language;
  setLanguage: (lang: Language) => void;
  t: Translations;
}

const LanguageContext = createContext<LanguageContextValue | null>(null);

function savedLanguage(): Language | null {
  const part = document.cookie.split("; ").find((p) => p.startsWith(`${LANGUAGE_COOKIE}=`));
  return parseLanguage(part?.slice(LANGUAGE_COOKIE.length + 1));
}

/**
 * `initialLanguage` is what the server rendered the page in (the saved choice,
 * else the browser's), and the whole page follows it, so server-rendered text
 * and client components never disagree. Choosing another language saves it in
 * a cookie and renders the page again on the server; the switcher shows the
 * choice meanwhile. If the cookie can't be saved, nothing changes.
 */
export function LanguageProvider({
  initialLanguage,
  children,
}: {
  initialLanguage: Language;
  children: React.ReactNode;
}) {
  const router = useRouter();
  const pathname = usePathname();
  const [, startTransition] = useTransition();
  const [selectedLanguage, setSelectedLanguage] = useOptimistic(initialLanguage);

  const setLanguage = useCallback(
    (next: Language) => {
      document.cookie = languageCookie(next);
      startTransition(() => {
        setSelectedLanguage(next);
        router.refresh();
      });
    },
    [router, setSelectedLanguage]
  );

  // Before the cookie, the choice lived in localStorage: carry it over once.
  useEffect(() => {
    try {
      const old = parseLanguage(localStorage.getItem(LANGUAGE_COOKIE));
      localStorage.removeItem(LANGUAGE_COOKIE);
      if (old && !savedLanguage()) setLanguage(old);
    } catch {
      // Storage unavailable: nothing to carry over.
    }
  }, [setLanguage]);

  // The root layout, and so `initialLanguage`, is not rendered again on a
  // client navigation, but the page is, from the cookie. When the two differ
  // (switched in another tab or window, or a refresh after a switch failed),
  // render everything again so the page is in one language. Checked after each
  // navigation and when the window comes back into view or focus.
  useEffect(() => {
    const sync = () => {
      const saved = savedLanguage();
      if (saved && saved !== initialLanguage) startTransition(() => router.refresh());
    };
    sync();
    const onVisible = () => {
      if (document.visibilityState === "visible") sync();
    };
    document.addEventListener("visibilitychange", onVisible);
    window.addEventListener("focus", sync);
    return () => {
      document.removeEventListener("visibilitychange", onVisible);
      window.removeEventListener("focus", sync);
    };
  }, [initialLanguage, pathname, router]);

  const value = useMemo(
    () => ({ language: initialLanguage, selectedLanguage, setLanguage, t: translations[initialLanguage] }),
    [initialLanguage, selectedLanguage, setLanguage]
  );

  return <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>;
}

export function useLanguage(): LanguageContextValue {
  const ctx = useContext(LanguageContext);
  if (!ctx) throw new Error("useLanguage must be used inside <LanguageProvider>");
  return ctx;
}
