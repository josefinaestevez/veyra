"use client";

import { useSyncExternalStore } from "react";
import { useLanguage } from "@/contexts/LanguageContext";
import { formatReadingDate } from "@/lib/locale";
import { savedReadingsLabel, spreadLabel, Translations } from "@/lib/translations";

/**
 * Journal text in the reader's language, for the server-rendered journal
 * pages (the language is only known in the browser).
 */

/** A fixed journal string, e.g. the page title. */
export function JournalText({ name }: { name: keyof Translations["journal"] }) {
  const { t } = useLanguage();
  return <>{t.journal[name]}</>;
}

/** "No readings saved yet." or "3 readings saved". */
export function SavedReadingsCount({ count }: { count: number }) {
  const { t } = useLanguage();
  return <>{count === 0 ? t.journal.empty : savedReadingsLabel(t, count)}</>;
}

/** "Single card" or "3-card spread". */
export function SpreadLabel({ count }: { count: number }) {
  const { t } = useLanguage();
  return <>{spreadLabel(t, count)}</>;
}

const subscribeNever = () => () => {};

/**
 * A reading's date in the reader's language. The server and the first
 * browser render use UTC so they match; after that it shows the reader's
 * own time zone.
 */
export function ReadingDate({ iso }: { iso: string }) {
  const { language } = useLanguage();
  const isClient = useSyncExternalStore(
    subscribeNever,
    () => true,
    () => false,
  );
  return <time dateTime={iso}>{formatReadingDate(iso, language, isClient ? undefined : "UTC")}</time>;
}
