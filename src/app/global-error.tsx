"use client";

import { useEffect, useSyncExternalStore } from "react";
import { ErrorContent } from "@/components/ErrorContent";
import { LANGUAGE_COOKIE, resolveLanguage } from "@/lib/language";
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
// The saved choice, else the browser's language, as the server would pick.
const browserLanguage = () =>
  resolveLanguage(
    document.cookie
      .split("; ")
      .find((part) => part.startsWith(`${LANGUAGE_COOKIE}=`))
      ?.slice(LANGUAGE_COOKIE.length + 1),
    navigator.language
  );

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
        <title>{`${t.title} · Veyra`}</title>
        <main className="max-w-2xl mx-auto px-6 py-16">
          <ErrorContent
            title={t.title}
            message={t.message}
            retryLabel={t.retry}
            onRetry={unstable_retry ?? reset}
            homeLabel={t.home}
            homeHref="/"
          />
        </main>
      </body>
    </html>
  );
}
