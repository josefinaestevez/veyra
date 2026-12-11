import { positionLabel, spreadGridClass } from "@/lib/spreads";
import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import Image from "next/image";
import { Card } from "@josefinaestevez/ui";
import { createClient } from "@/lib/supabase/server";
import { HeaderLayout } from "@/components/ui/HeaderLayout";
import { cardName, resolveDrawnCards } from "@/lib/cards";
import { getRequestLanguage } from "@/lib/request-language";
import { localizedHref } from "@/lib/localized-href";
import { signInHref, withQuery } from "@/lib/private-pages";
import { sessionState } from "@/lib/supabase/session-state";
import { translations } from "@/lib/translations";
import { isReadingId, journalEntryResult, parseSavedReading } from "@/lib/journal";
import { DeleteReadingButton } from "@/components/journal/DeleteReadingButton";
import { JournalBackLink, JournalNotice } from "@/components/journal/JournalNotice";
import { ReadingDate } from "@/components/journal/ReadingDate";
import { LongInterpretations } from "@/components/reading/LongInterpretations";
import { CardsTogether } from "@/components/reading/CardsTogether";
import { paragraphs } from "@/lib/reading-text";

export async function generateMetadata(): Promise<Metadata> {
  const { pageMeta } = translations[await getRequestLanguage()];
  return { ...pageMeta.journalEntry, robots: { index: false } };
}

export default async function JournalEntryPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const { id } = await params;
  const language = await getRequestLanguage();
  const text = translations[language].journal;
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
    const path = withQuery(`/journal/${encodeURIComponent(id)}`, await searchParams);
    redirect(signInHref(localizedHref(path, language), language));
  }
  if (!user) {
    return (
      <HeaderLayout>
        <main className="max-w-2xl mx-auto px-6 py-16">
          <JournalNotice kind="entryLoadError" showBackLink isPageTitle />
        </main>
      </HeaderLayout>
    );
  }

  // A malformed id can't match a reading, and would make Postgres fail the uuid cast.
  if (!isReadingId(id)) notFound();

  const result = journalEntryResult<unknown>(
    await supabase.from("readings").select("id, created_at, intention, drawn_cards, reading").eq("id", id).maybeSingle()
  );

  if (result.status === "not_found") notFound();
  if (result.status === "error") {
    return (
      <HeaderLayout>
        <main className="max-w-2xl mx-auto px-6 py-16">
          <JournalNotice kind="entryLoadError" showBackLink isPageTitle />
        </main>
      </HeaderLayout>
    );
  }

  const entry = parseSavedReading(result.data);
  // A malformed row: say so, and let the reader remove it.
  if (!entry) {
    console.error("Malformed journal entry:", id);
    return (
      <HeaderLayout>
        <main className="max-w-2xl mx-auto px-6 py-16 text-center">
          <JournalNotice kind="entryUnreadable" showBackLink isPageTitle />
          <DeleteReadingButton id={id} />
        </main>
      </HeaderLayout>
    );
  }

  const { reading, intention, created_at } = entry;
  const drawn_cards = resolveDrawnCards(entry.drawn_cards);
  // A daily card has 1 card and the other readings 3; readings saved before #140 can also have 2.
  const spreadGrid = spreadGridClass(drawn_cards.length);

  return (
    <HeaderLayout>
      <main>
        <article className="w-full max-w-4xl mx-auto px-6 py-16 space-y-12">
          {/* Back */}
          <JournalBackLink />

          {/* Header */}
          <header className="text-center space-y-3 max-w-2xl mx-auto wrap-anywhere">
            <p className="font-sans text-arcana-muted text-xs">
              <ReadingDate iso={created_at} />
            </p>
            <h1 className="font-serif text-arcana-parchment text-4xl">{reading.title}</h1>
            {intention && <p className="font-sans text-arcana-accent text-sm italic">&ldquo;{intention}&rdquo;</p>}
            <p className="font-sans text-arcana-accent text-base leading-relaxed">{reading.summary}</p>
          </header>

          {/* Cards */}
          <section className={spreadGrid}>
            {drawn_cards.map((dc, i) => (
              <Card key={dc.card.id} variant="muted" className="flex flex-col items-center gap-4">
                <div className="relative h-48 w-32 rounded-lg overflow-hidden shrink-0">
                  <Image
                    src={dc.card.imageUrl}
                    alt={cardName(dc.card, language)}
                    fill
                    sizes="128px"
                    className="object-contain"
                  />
                </div>
                <div className="text-center space-y-1">
                  <p className="font-sans text-xs uppercase tracking-widest text-arcana-accent">
                    {positionLabel(reading.position_labels[i], dc.position, translations[language].positions)}
                  </p>
                  <p className="font-serif text-arcana-parchment text-lg font-bold">{cardName(dc.card, language)}</p>
                </div>
                {reading.interpretations[i] && (
                  <div className="space-y-2 text-center">
                    {paragraphs(reading.interpretations[i].short).map((para, j) => (
                      <p key={j} className="font-sans text-arcana-parchment/70 text-sm leading-relaxed">
                        {para}
                      </p>
                    ))}
                  </div>
                )}
              </Card>
            ))}
          </section>

          {/* Long interpretations, as on the live result */}
          <LongInterpretations
            drawnCards={drawn_cards}
            interpretations={reading.interpretations}
            gridClassName={spreadGrid}
          />

          <CardsTogether title={translations[language].readingDisplay.togetherTitle} text={reading.together} />

          {/* Reflection + Actions */}
          <section className="grid grid-cols-1 md:grid-cols-2 gap-10 max-w-3xl mx-auto">
            <div className="space-y-3">
              <h2 className="font-serif text-arcana-accent text-lg">{text.reflectTitle}</h2>
              <ul className="space-y-3">
                {reading.reflection_questions.map((q, i) => (
                  <li key={i} className="flex gap-3 items-start">
                    <span aria-hidden="true" className="text-arcana-accent/40 mt-1 shrink-0">
                      ✦
                    </span>
                    <p className="font-sans text-arcana-parchment/80 text-sm leading-relaxed">{q}</p>
                  </li>
                ))}
              </ul>
            </div>
            <div className="space-y-3">
              <h2 className="font-serif text-arcana-accent text-lg">{text.actionsTitle}</h2>
              <ol className="space-y-3">
                {reading.actions.map((action, i) => (
                  <li key={i} className="flex gap-3 items-start">
                    <span className="font-sans text-arcana-accent text-sm mt-0.5 shrink-0">{i + 1}.</span>
                    <p className="font-sans text-arcana-parchment/80 text-sm leading-relaxed">{action}</p>
                  </li>
                ))}
              </ol>
            </div>
          </section>

          {/* Closing */}
          <footer className="text-center border-t border-arcana-accent/20 pt-8 space-y-6">
            <p className="font-serif text-arcana-mist text-base italic">&ldquo;{reading.closing}&rdquo;</p>
            <p className="font-sans text-arcana-muted text-xs">{translations[language].readingDisplay.aiNote}</p>
            <DeleteReadingButton id={entry.id} />
          </footer>
        </article>
      </main>
    </HeaderLayout>
  );
}
