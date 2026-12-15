"use client";

import { useEffect, useRef, useState } from "react";
import { LocalizedLink as Link } from "@/components/ui/LocalizedLink";
import { Button, cardVariants } from "@josefinaestevez/ui";
import { ReadingDate } from "@/components/journal/ReadingDate";
import { useLanguage } from "@/contexts/LanguageContext";
import { cardName, resolveDrawnCards } from "@/lib/cards";
import { appendEntries, JOURNAL_PAGE_SIZE, type JournalEntry } from "@/lib/journal";
import { readingLabel, showingLabel } from "@/lib/translations";

/**
 * The journal's list of readings, newest first. The server renders the first
 * page; "Load more" fetches the next one from GET /api/readings, so the page
 * never loads every reading at once. `total` is how many the reader has saved.
 */
export function JournalList({ initialEntries, total }: { initialEntries: JournalEntry[]; total: number }) {
  const { t, language } = useLanguage();
  const [entries, setEntries] = useState(initialEntries);
  // A short page means the end, even if `total` is stale (readings removed elsewhere).
  const [reachedEnd, setReachedEnd] = useState(initialEntries.length < JOURNAL_PAGE_SIZE);
  const [loading, setLoading] = useState(false);
  const [failed, setFailed] = useState(false);
  // The first entry of the page just loaded, so keyboard and screen reader users land on new content.
  const focusId = useRef<string | null>(null);
  const listRef = useRef<HTMLUListElement>(null);

  useEffect(() => {
    if (!focusId.current) return;
    listRef.current?.querySelector<HTMLElement>(`a[data-entry-id="${focusId.current}"]`)?.focus();
    focusId.current = null;
  }, [entries]);

  async function loadMore() {
    if (loading) return;
    setLoading(true);
    setFailed(false);
    try {
      const response = await fetch(`/api/readings?offset=${entries.length}`);
      if (!response.ok) throw new Error(`Loading readings failed: ${response.status}`);
      const { entries: page } = (await response.json()) as { entries: JournalEntry[] };
      const next = appendEntries(entries, page);
      setReachedEnd(page.length < JOURNAL_PAGE_SIZE);
      setEntries(next);
      if (next.length > entries.length) focusId.current = next[entries.length].id;
    } catch {
      setFailed(true);
    } finally {
      setLoading(false);
    }
  }

  const hasMore = !reachedEnd && entries.length < total;
  // At the end of the list the count is what was found, even if readings were removed elsewhere since the page loaded.
  const shownTotal = reachedEnd ? entries.length : total;

  return (
    <>
      <ul ref={listRef} className="space-y-3">
        {entries.map((entry) => (
          <li key={entry.id}>
            <Link
              href={`/journal/${entry.id}`}
              data-entry-id={entry.id}
              className={cardVariants({
                variant: "muted",
                className: "flex flex-col gap-3 hover:border-arcana-accent/30 hover:bg-white/[0.02] transition-all",
              })}
            >
              {/* Top row: date + reading type */}
              <div className="flex items-center justify-between gap-4">
                <p className="font-sans text-arcana-muted text-xs">
                  <ReadingDate iso={entry.created_at} />
                </p>
                {entry.drawn_cards.length > 0 && (
                  <span className="font-sans text-arcana-accent text-xs uppercase tracking-widest">
                    {readingLabel(t, null, entry.drawn_cards.length)}
                  </span>
                )}
              </div>

              {/* Reading title */}
              <p className="font-serif text-arcana-parchment text-xl leading-snug wrap-anywhere">
                {entry.title || t.journal.entryUnreadable}
              </p>

              {/* Intention if present */}
              {entry.intention && (
                <p className="font-sans text-arcana-muted text-sm italic line-clamp-1">
                  &ldquo;{entry.intention}&rdquo;
                </p>
              )}

              {/* Cards */}
              <div className="flex gap-2 flex-wrap">
                {resolveDrawnCards(entry.drawn_cards).map((dc) => (
                  <span
                    key={dc.card.id}
                    className="font-sans text-xs text-arcana-accent border border-arcana-accent/15 rounded-full px-2.5 py-0.5"
                  >
                    {cardName(dc.card, language)}
                  </span>
                ))}
              </div>
            </Link>
          </li>
        ))}
      </ul>

      {total > JOURNAL_PAGE_SIZE && (
        <div className="flex flex-col items-center gap-3">
          {/* The polite status announces each page as it is added. */}
          <p role="status" className="font-sans text-arcana-muted text-xs">
            {showingLabel(t, Math.min(entries.length, shownTotal), shownTotal)}
          </p>
          {failed && (
            <p role="alert" className="font-sans text-arcana-danger text-xs">
              {t.journal.loadMoreError}
            </p>
          )}
          {hasMore && (
            <Button variant="ghost" isLoading={loading} onClick={loadMore}>
              {loading ? t.journal.loadingMore : failed ? t.journal.retry : t.journal.loadMore}
            </Button>
          )}
        </div>
      )}
    </>
  );
}
