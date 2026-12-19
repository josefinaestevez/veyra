"use client";

import Link from "next/link";
import { ErrorState } from "@josefinaestevez/ui";
import { useEffect, useTransition } from "react";
import { useRouter } from "next/navigation";
import { HeaderLayout } from "@/components/ui/HeaderLayout";
import { useLanguage } from "@/contexts/LanguageContext";
import { localizedHref } from "@/lib/localized-href";

interface ErrorPageProps {
  error: Error & { digest?: string };
  /** Re-renders the segment on the client only. */
  reset: () => void;
  /** Refetches and re-renders the segment, when this Next.js version provides it. */
  unstable_retry?: () => void;
}

/** Errors thrown while rendering a page, below the root layout. */
export default function ErrorPage({ error, reset, unstable_retry }: ErrorPageProps) {
  const { t, language } = useLanguage();
  const router = useRouter();
  const [, startTransition] = useTransition();

  useEffect(() => {
    console.error(error);
  }, [error]);

  // Error pages are client components, so they can't export metadata.
  useEffect(() => {
    const previous = document.title;
    document.title = "Something Went Wrong · Lucero Tarot";
    return () => {
      document.title = previous;
    };
  }, []);

  const retry = () => {
    if (unstable_retry) {
      unstable_retry();
      return;
    }
    // Without unstable_retry, refresh server data first so a server error can recover.
    startTransition(() => {
      router.refresh();
      reset();
    });
  };

  return (
    <HeaderLayout>
      <main className="max-w-2xl mx-auto px-6 py-16">
        <ErrorState
          title={t.errorPage.title}
          message={t.errorPage.message}
          retryLabel={t.errorPage.retry}
          onRetry={retry}
          homeLabel={t.errorPage.home}
          homeHref={localizedHref("/", language)}
          linkComponent={Link}
          className="px-0 py-4"
        />
      </main>
    </HeaderLayout>
  );
}
