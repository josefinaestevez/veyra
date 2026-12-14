import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { LocalizedLink as Link } from "@/components/ui/LocalizedLink";
import { createClient } from "@/lib/supabase/server";
import { HeaderLayout } from "@/components/ui/HeaderLayout";
import { JournalNotice } from "@/components/journal/JournalNotice";
import { JournalList } from "@/components/journal/JournalList";
import { PracticeRhythm } from "@/components/lessons/PracticeRhythm";
import { DeleteAccount } from "@/components/account/DeleteAccount";
import { usesSignInWithApple } from "@/lib/sign-in-method";
import { getRequestLanguage } from "@/lib/request-language";
import { localizedHref } from "@/lib/localized-href";
import { signInHref, withQuery } from "@/lib/private-pages";
import { sessionState } from "@/lib/supabase/session-state";
import { savedReadingsLabel, translations } from "@/lib/translations";
import { JOURNAL_LIST_COLUMNS, journalListResult, journalPageRange, parseJournalEntries } from "@/lib/journal";

export async function generateMetadata(): Promise<Metadata> {
  const { pageMeta } = translations[await getRequestLanguage()];
  return { ...pageMeta.journal, robots: { index: false } };
}

export default async function JournalPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const language = await getRequestLanguage();
  const t = translations[language];
  const text = t.journal;
  const supabase = await createClient();
  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  // Signed out: the proxy has already sent visitors to the sign-in page (#211).
  // This is the backstop in case it didn't run or couldn't tell. When Supabase
  // Auth can't answer, say the journal couldn't load rather than ask a reader
  // who may be signed in to sign in again.
  const session = sessionState({ user, error: authError });
  if (session === "signedOut") {
    redirect(signInHref(localizedHref(withQuery("/journal", await searchParams), language), language));
  }
  if (!user) {
    return (
      <HeaderLayout>
        <main className="max-w-2xl mx-auto px-6 py-16 space-y-10">
          <h1 className="font-serif text-arcana-parchment text-4xl">{text.title}</h1>
          <JournalNotice kind="loadError" />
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
  const result = journalListResult<unknown>({ data, error });

  if (result.status !== "ok") {
    return (
      <HeaderLayout>
        <main className="max-w-2xl mx-auto px-6 py-16 space-y-10">
          <h1 className="font-serif text-arcana-parchment text-4xl">{text.title}</h1>
          <JournalNotice kind="loadError" />
        </main>
      </HeaderLayout>
    );
  }

  const entries = parseJournalEntries(result.data);
  const total = Math.max(count ?? 0, entries.length);

  return (
    <HeaderLayout>
      <main className="max-w-2xl mx-auto px-6 py-16 space-y-10">
        <header className="space-y-2">
          <h1 className="font-serif text-arcana-parchment text-4xl">{text.title}</h1>
          <p className="font-sans text-arcana-muted text-sm">
            {total === 0 ? text.empty : savedReadingsLabel(t, total)}
          </p>
          <PracticeRhythm className="space-y-1" />
        </header>

        {entries.length === 0 ? (
          <div className="text-center py-20 space-y-4">
            <p aria-hidden="true" className="font-serif text-arcana-mist/40 text-2xl">
              ✦
            </p>
            <p className="font-sans text-arcana-muted text-sm">{text.emptyHint}</p>
            <Link
              href="/reading"
              className="inline-block font-sans text-xs uppercase tracking-widest text-arcana-accent hover:text-arcana-parchment transition-colors mt-2"
            >
              {text.startReading}
            </Link>
          </div>
        ) : (
          <JournalList key={`${total}:${entries[0]?.id}`} initialEntries={entries} total={total} />
        )}

        {/* The journal is the only page for signed-in readers, so the account lives here (#245). */}
        <DeleteAccount email={user.email ?? null} usesApple={usesSignInWithApple(user)} />
      </main>
    </HeaderLayout>
  );
}
