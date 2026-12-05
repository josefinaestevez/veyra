import type { Language } from "@/lib/translations";

/** The BCP 47 locale used to format dates for each language. */
export const LOCALES: Record<Language, string> = {
  en: "en-US",
  es: "es-AR",
};

/**
 * A saved reading's date in the reader's language, e.g. "December 5, 2026" or
 * "5 de diciembre de 2026". Pass `timeZone` to get the same text on the server
 * and in the browser.
 */
export function formatReadingDate(iso: string, language: Language, timeZone?: string): string {
  return new Date(iso).toLocaleDateString(LOCALES[language], {
    year: "numeric",
    month: "long",
    day: "numeric",
    timeZone,
  });
}
