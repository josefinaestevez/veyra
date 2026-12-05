"use client";

import { useTransition } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Button } from "@josefinaestevez/ui";
import { useLanguage } from "@/contexts/LanguageContext";

type NoticeKind = "loadError" | "entryLoadError" | "entryNotFound";

/**
 * A journal load problem, in the reader's language. Errors offer a retry that
 * re-renders the page on the server; "not found" only links back.
 */
export function JournalNotice({ kind, showBackLink = false }: { kind: NoticeKind; showBackLink?: boolean }) {
  const { t } = useLanguage();
  const router = useRouter();
  const [retrying, startRetry] = useTransition();
  const isError = kind !== "entryNotFound";

  return (
    <div className="text-center py-20 space-y-6">
      <p className="font-serif text-arcana-mist/40 text-2xl" aria-hidden="true">✦</p>
      <p role={isError ? "alert" : undefined} className="font-sans text-arcana-mist/70 text-sm">
        {t.journal[kind]}
      </p>
      <div className="flex flex-col items-center gap-3">
        {isError && (
          <Button variant="primary" isLoading={retrying} onClick={() => startRetry(() => router.refresh())}>
            {t.journal.retry}
          </Button>
        )}
        {showBackLink && <JournalBackLink />}
      </div>
    </div>
  );
}

/** "← Journal" in the reader's language. */
export function JournalBackLink() {
  const { t } = useLanguage();
  return (
    <Link
      href="/journal"
      className="font-sans text-xs uppercase tracking-widest text-arcana-mist/40 hover:text-arcana-mist/70 transition-colors"
    >
      {t.journal.backToJournal}
    </Link>
  );
}
