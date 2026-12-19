"use client";

import Link from "next/link";
import { ErrorState } from "@josefinaestevez/ui";
import { useEffect, useSyncExternalStore } from "react";
import { languageOfPath, localizedHref } from "@/lib/localized-href";
import { translations } from "@/lib/translations";
import { fontVariables } from "./fonts";
import "./globals.css";

interface GlobalErrorProps {
  error: Error & { digest?: string };
  reset: () => void;
  unstable_retry?: () => void;
}

/**
 * Errors in the root layout itself, which replace the whole document. Next.js's
 * built-in page styles itself with an inline <style> the Content-Security-Policy
 * blocks (#135); this one uses the site's stylesheet. The language provider is
 * part of the failed layout, so the language is read again in the browser.
 */
const subscribeNever = () => () => {};
// The language of the URL, as the server would pick.
const browserLanguage = () => languageOfPath(window.location.pathname);

export default function GlobalError({ error, reset, unstable_retry }: GlobalErrorProps) {
  // English on the server and in the first browser render, so they match.
  const language = useSyncExternalStore(subscribeNever, browserLanguage, () => "en" as const);
  const t = translations[language].errorPage;

  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <html lang={language} className={`${fontVariables} h-full antialiased`}>
      <body className="min-h-full flex flex-col">
        <title>{`${t.title} · Lucero Tarot`}</title>
        <main className="max-w-2xl mx-auto px-6 py-16">
          <ErrorState
            title={t.title}
            message={t.message}
            retryLabel={t.retry}
            onRetry={unstable_retry ?? reset}
            homeLabel={t.home}
            homeHref={localizedHref("/", language)}
            linkComponent={Link}
            className="px-0 py-4"
          />
        </main>
      </body>
    </html>
  );
}
