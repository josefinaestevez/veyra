"use client";

import { useSyncExternalStore } from "react";
import { useLanguage } from "@/contexts/LanguageContext";
import { formatReadingDate } from "@/lib/locale";

const subscribeNever = () => () => {};

/**
 * A reading's date in the reader's language. A client component for the time
 * zone, which only the browser knows: the server and the first browser render
 * use UTC so they match; after that it shows the reader's own time zone.
 */
export function ReadingDate({ iso }: { iso: string }) {
  const { language } = useLanguage();
  const isClient = useSyncExternalStore(
    subscribeNever,
    () => true,
    () => false
  );
  return <time dateTime={iso}>{formatReadingDate(iso, language, isClient ? undefined : "UTC")}</time>;
}
