"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useOptimistic, useTransition } from "react";
import { usePathname, useRouter } from "next/navigation";
import { Language, Translations, translations } from "@/lib/translations";
import { LANGUAGE_COOKIE, languageCookie, parseLanguage } from "@/lib/language";
import { languageOfPath, localizedHref } from "@/lib/localized-href";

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
 * `initialLanguage` is what the server rendered the page in: Spanish on a
 * `/es` URL, English otherwise (see getRequestLanguage). The URL alone decides
 * it. Choosing another language saves the choice in a cookie, which only stops
 * the proxy's first-visit redirect to `/es`, and goes to the same page under
 * the other prefix (keeping query and hash); the switcher shows the choice
 * meanwhile.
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
      const { pathname, search, hash } = window.location;
      const current = `${pathname}${search}${hash}`;
      const target = localizedHref(current, next);
      if (target === current) return;
      startTransition(() => {
        setSelectedLanguage(next);
        router.push(target);
      });
    },
    [router, setSelectedLanguage]
  );

  // Before the cookie, the choice lived in localStorage: carry it over once.
  // Only the cookie: the URL the reader opened still decides the language.
  useEffect(() => {
    try {
      const old = parseLanguage(localStorage.getItem(LANGUAGE_COOKIE));
      localStorage.removeItem(LANGUAGE_COOKIE);
      if (old && !savedLanguage()) document.cookie = languageCookie(old);
    } catch {
      // Storage unavailable: nothing to carry over.
    }
  }, []);

  // The root layout, and so `initialLanguage`, is not rendered again on a
  // client navigation, but the page is. When the URL is in the other language
  // (after the switcher, or the back and forward buttons), render everything
  // again so the page is in one language. Checked after each navigation.
  useEffect(() => {
    if (languageOfPath(window.location.pathname) !== initialLanguage) startTransition(() => router.refresh());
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
