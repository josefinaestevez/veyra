"use client";

import { useTransition } from "react";
import { LocalizedLink as Link } from "@/components/ui/LocalizedLink";
import { useRouter } from "next/navigation";
import { Button } from "@josefinaestevez/ui";
import { useLanguage } from "@/contexts/LanguageContext";

type NoticeKind = "loadError" | "entryLoadError" | "entryNotFound" | "entryUnreadable";

/**
 * A journal load problem, in the reader's language. Errors offer a retry that
 * re-renders the page on the server; "not found" and "unreadable" only link back. On a page
 * with no other heading, `isPageTitle` makes the message its h1.
 */
export function JournalNotice({
  kind,
  showBackLink = false,
  isPageTitle = false,
}: {
  kind: NoticeKind;
  showBackLink?: boolean;
  isPageTitle?: boolean;
}) {
  const { t } = useLanguage();
  const router = useRouter();
  const [retrying, startRetry] = useTransition();
  // Retrying can't mend a missing or malformed reading.
  const isError = kind === "loadError" || kind === "entryLoadError";

  return (
    <div className="text-center py-20 space-y-6">
      <p className="font-display text-text-secondary/40 text-2xl" aria-hidden="true">
        ✦
      </p>
      {isPageTitle ? (
        // The alert role sits inside the heading so it doesn't replace it.
        <h1 className="font-text text-text-muted text-sm">
          <span role={isError ? "alert" : undefined}>{t.journal[kind]}</span>
        </h1>
      ) : (
        <p role={isError ? "alert" : undefined} className="font-text text-text-muted text-sm">
          {t.journal[kind]}
        </p>
      )}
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
      className="font-text text-xs uppercase tracking-widest text-text-muted hover:text-text-secondary transition-colors"
    >
      {t.journal.backToJournal}
    </Link>
  );
}
