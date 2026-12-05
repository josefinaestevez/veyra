import { redirect } from "next/navigation";
import Link from "next/link";
import { cardVariants } from "@josefinaestevez/ui";
import { createClient } from "@/lib/supabase/server";
import { HeaderLayout } from "@/components/ui/HeaderLayout";
import { JournalNotice } from "@/components/journal/JournalNotice";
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

export const metadata = { title: "Journal — Veyra" };

function spreadLabel(count: number) {
  if (count === 1) return "Single card";
  if (count === 3) return "3-card spread";
  return `${count}-card spread`;
}

export default async function JournalPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) redirect("/");

  const result = journalListResult<SavedReading>(
    await supabase
      .from("readings")
      .select("id, created_at, intention, drawn_cards, reading")
      .order("created_at", { ascending: false })
  );

  if (result.status !== "ok") {
    return (
      <HeaderLayout>
        <main className="max-w-2xl mx-auto px-6 py-16 space-y-10">
          <h1 className="font-serif text-arcana-parchment text-4xl">Your Journal</h1>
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
          <h1 className="font-serif text-arcana-parchment text-4xl">Your Journal</h1>
          <p className="font-sans text-arcana-muted text-sm">
            {entries.length === 0
              ? "No readings saved yet."
              : `${entries.length} reading${entries.length === 1 ? "" : "s"} saved`}
          </p>
        </header>

        {entries.length === 0 ? (
          <div className="text-center py-20 space-y-4">
            <p aria-hidden="true" className="font-serif text-arcana-mist/40 text-2xl">✦</p>
            <p className="font-sans text-arcana-muted text-sm">
              Complete a reading and save it to see it here.
            </p>
            <Link
              href="/reading"
              className="inline-block font-sans text-xs uppercase tracking-widest text-arcana-accent hover:text-arcana-parchment transition-colors mt-2"
            >
              Start a reading →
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
                      {new Date(entry.created_at).toLocaleDateString("en-US", {
                        year: "numeric",
                        month: "long",
                        day: "numeric",
                      })}
                    </p>
                    <span className="font-sans text-arcana-accent text-xs uppercase tracking-widest">
                      {spreadLabel(entry.drawn_cards.length)}
                    </span>
                  </div>

                  {/* Reading title */}
                  <p className="font-serif text-arcana-parchment text-xl leading-snug">
                    {entry.reading.title}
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
                        {dc.card.name}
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
