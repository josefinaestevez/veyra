import type { Metadata } from "next";
import Link from "next/link";
import { cardVariants } from "@josefinaestevez/ui";
import { createClient } from "@/lib/supabase/server";
import { HeaderLayout } from "@/components/ui/HeaderLayout";
import { JournalNotice } from "@/components/journal/JournalNotice";
import { JournalSignIn } from "@/components/journal/JournalSignIn";
import { JournalText, ReadingDate, SavedReadingsCount, SpreadLabel } from "@/components/journal/JournalText";
import { CardName } from "@/components/cards/CardText";
import { resolveDrawnCards } from "@/lib/cards";
import { journalListResult } from "@/lib/journal";
import { DrawnCard, ReadingResponse } from "@/types";

interface SavedReading {
  id: string;
  created_at: string;
  intention: string | null;
  drawn_cards: DrawnCard[];
  reading: ReadingResponse;
}

export const metadata: Metadata = {
  title: "Journal",
  description: "Your saved tarot readings.",
  robots: { index: false },
};

export default async function JournalPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  // Signed out: ask to sign in here rather than sending the visitor away.
  if (!user) {
    return (
      <HeaderLayout>
        <main className="max-w-2xl mx-auto px-6 py-16 space-y-10">
          <h1 className="font-serif text-arcana-parchment text-4xl">
            <JournalText name="title" />
          </h1>
          <JournalSignIn />
        </main>
      </HeaderLayout>
    );
  }

  const result = journalListResult<SavedReading>(
    await supabase
      .from("readings")
      .select("id, created_at, intention, drawn_cards, reading")
      .order("created_at", { ascending: false }),
  );

  if (result.status !== "ok") {
    return (
      <HeaderLayout>
        <main className="max-w-2xl mx-auto px-6 py-16 space-y-10">
          <h1 className="font-serif text-arcana-parchment text-4xl">
            <JournalText name="title" />
          </h1>
          <JournalNotice kind="loadError" />
        </main>
      </HeaderLayout>
    );
  }

  const entries = result.data;

  return (
    <HeaderLayout>
      <main className="max-w-2xl mx-auto px-6 py-16 space-y-10">
        <header className="space-y-2">
          <h1 className="font-serif text-arcana-parchment text-4xl">
            <JournalText name="title" />
          </h1>
          <p className="font-sans text-arcana-muted text-sm">
            <SavedReadingsCount count={entries.length} />
          </p>
        </header>

        {entries.length === 0 ? (
          <div className="text-center py-20 space-y-4">
            <p aria-hidden="true" className="font-serif text-arcana-mist/40 text-2xl">
              ✦
            </p>
            <p className="font-sans text-arcana-muted text-sm">
              <JournalText name="emptyHint" />
            </p>
            <Link
              href="/reading"
              className="inline-block font-sans text-xs uppercase tracking-widest text-arcana-accent hover:text-arcana-parchment transition-colors mt-2"
            >
              <JournalText name="startReading" />
            </Link>
          </div>
        ) : (
          <ul className="space-y-3">
            {entries.map((entry) => (
              <li key={entry.id}>
                <Link
                  href={`/journal/${entry.id}`}
                  className={cardVariants({
                    variant: "muted",
                    className: "flex flex-col gap-3 hover:border-arcana-accent/30 hover:bg-white/[0.02] transition-all",
                  })}
                >
                  {/* Top row: date + spread type */}
                  <div className="flex items-center justify-between gap-4">
                    <p className="font-sans text-arcana-muted text-xs">
                      <ReadingDate iso={entry.created_at} />
                    </p>
                    <span className="font-sans text-arcana-accent text-xs uppercase tracking-widest">
                      <SpreadLabel count={entry.drawn_cards.length} />
                    </span>
                  </div>

                  {/* Reading title */}
                  <p className="font-serif text-arcana-parchment text-xl leading-snug">{entry.reading.title}</p>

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
                        <CardName card={dc.card} />
                      </span>
                    ))}
                  </div>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </main>
    </HeaderLayout>
  );
}
