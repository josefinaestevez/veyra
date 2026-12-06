import type { Metadata } from "next";
import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { HeaderLayout } from "@/components/ui/HeaderLayout";
import { JournalNotice } from "@/components/journal/JournalNotice";
import { JournalSignIn } from "@/components/journal/JournalSignIn";
import { JournalList } from "@/components/journal/JournalList";
import { JournalText, SavedReadingsCount } from "@/components/journal/JournalText";
import { JOURNAL_LIST_COLUMNS, journalListResult, journalPageRange, type JournalEntry } from "@/lib/journal";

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

  // The first page only, plus the exact total for the count; "Load more" fetches the rest.
  const { data, error, count } = await supabase
    .from("readings")
    .select(JOURNAL_LIST_COLUMNS, { count: "exact" })
    .order("created_at", { ascending: false })
    .order("id", { ascending: false })
    .range(...journalPageRange(0));
  const result = journalListResult<JournalEntry>({ data, error });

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
  const total = Math.max(count ?? 0, entries.length);

  return (
    <HeaderLayout>
      <main className="max-w-2xl mx-auto px-6 py-16 space-y-10">
        <header className="space-y-2">
          <h1 className="font-serif text-arcana-parchment text-4xl">
            <JournalText name="title" />
          </h1>
          <p className="font-sans text-arcana-muted text-sm">
            <SavedReadingsCount count={total} />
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
          <JournalList key={`${total}:${entries[0]?.id}`} initialEntries={entries} total={total} />
        )}
      </main>
    </HeaderLayout>
  );
}
