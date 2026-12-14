import type { Metadata } from "next";
import { LocalizedLink as Link } from "@/components/ui/LocalizedLink";
import { notFound, redirect } from "next/navigation";
import { buttonVariants } from "@josefinaestevez/ui";
import { JsonLd, breadcrumbs } from "@/components/JsonLd";
import { MarkDone } from "@/components/lessons/LessonProgressViews";
import { LESSONS, PHASES, getLesson, phaseOf } from "@/constants/lessons";
import { isLockedLesson } from "@/constants/lesson-access";
import { SignedOutGuard } from "@/components/lessons/SignedOutGuard";
import { localizedHref } from "@/lib/localized-href";
import { signInHref } from "@/lib/private-pages";
import { createClient } from "@/lib/supabase/server";
import { READING_TYPE_PARAM } from "@/lib/spreads";
import { sessionState } from "@/lib/supabase/session-state";
import { SHARE_IMAGE, absoluteUrl, alternatesFor, openGraphFor, twitterFor } from "@/lib/alternates";
import { cardName, getCard } from "@/lib/cards";
import { getRequestLanguage } from "@/lib/request-language";
import { BASE_URL } from "@/lib/site";
import { translations } from "@/lib/translations";

/** The lesson at this address and its place in the course, or a 404. */
function findLesson(id: string) {
  const lesson = getLesson(id);
  if (!lesson) notFound();
  return { lesson, index: LESSONS.indexOf(lesson) };
}

export async function generateMetadata({ params }: { params: Promise<{ lesson: string }> }): Promise<Metadata> {
  const { lesson } = findLesson((await params).lesson);
  const language = await getRequestLanguage();
  const { title, summary } = lesson[language];
  const { lessons } = translations[language];
  return {
    title: `${title} · ${lessons.title}`,
    description: summary,
    alternates: alternatesFor(`/learn/${lesson.id}`, language),
    openGraph: openGraphFor(`/learn/${lesson.id}`, language, { title, description: summary }),
    twitter: twitterFor({ title, description: summary }),
  };
}

// Rendered on each request, in the reader's language (no static params). The
// lessons for signed-in readers are private pages: the proxy sends signed-out
// visitors to the sign-in page before this runs (lib/private-pages).
export default async function LessonPage({ params }: { params: Promise<{ lesson: string }> }) {
  const { lesson, index } = findLesson((await params).lesson);

  const language = await getRequestLanguage();
  const text = translations[language].lessons;
  const locked = isLockedLesson(lesson.id);

  if (locked) {
    // Signed out: the proxy has already sent visitors to the sign-in page.
    // This is the backstop in case it didn't run or couldn't tell, as on the
    // journal pages. When Supabase Auth can't answer, say so rather than show
    // the lesson or ask a reader who may be signed in to sign in again.
    const supabase = await createClient();
    const {
      data: { user },
      error,
    } = await supabase.auth.getUser();
    if (sessionState({ user, error }) === "signedOut") {
      redirect(signInHref(localizedHref(`/learn/${lesson.id}`, language), language));
    }
    if (!user) {
      return (
        <main className="min-h-screen px-6 py-16 max-w-2xl mx-auto text-center space-y-6">
          <h1 className="font-serif text-4xl text-arcana-parchment">{lesson[language].title}</h1>
          <p role="alert" className="font-sans text-arcana-muted text-sm">
            {text.accessError}
          </p>
          <Link href="/learn" className="font-sans text-arcana-accent text-sm underline underline-offset-4">
            {text.back}
          </Link>
        </main>
      );
    }
  }
  const content = lesson[language];
  const prev = index > 0 ? LESSONS[index - 1] : null;
  const next = index < LESSONS.length - 1 ? LESSONS[index + 1] : null;
  const cards = lesson.cards.flatMap((cardId) => getCard(cardId) ?? []);
  const phase = phaseOf(lesson);

  return (
    <main className="min-h-screen px-6 py-16 max-w-2xl mx-auto">
      {locked && <SignedOutGuard />}
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "Article",
          headline: content.title,
          description: content.summary,
          inLanguage: language,
          url: absoluteUrl(`/learn/${lesson.id}`, language),
          mainEntityOfPage: absoluteUrl(`/learn/${lesson.id}`, language),
          // The share card, and the square icon for results that want 1:1 (#268).
          image: [new URL(SHARE_IMAGE.url, BASE_URL).href, `${BASE_URL}/icons/icon-512.png`],
          author: { "@type": "Organization", name: "Lucero Tarot", url: BASE_URL },
          publisher: { "@type": "Organization", name: "Lucero Tarot", url: BASE_URL },
        }}
      />
      <JsonLd
        data={breadcrumbs([
          ["Lucero Tarot", absoluteUrl("/", language)],
          [text.title, absoluteUrl("/learn", language)],
          [content.title, absoluteUrl(`/learn/${lesson.id}`, language)],
        ])}
      />
      <Link
        href="/learn"
        className="font-sans text-arcana-muted text-sm hover:text-arcana-mist transition-colors mb-10 inline-block"
      >
        {text.back}
      </Link>

      <header className="space-y-2 mb-10">
        <p className="font-sans text-arcana-accent text-xs uppercase tracking-widest">
          {text.phaseLabel} {PHASES.indexOf(phase) + 1} · {phase[language].title} · {text.lessonLabel} {index + 1}
        </p>
        <h1 className="font-serif text-4xl text-arcana-parchment">{content.title}</h1>
        <p className="font-sans text-arcana-parchment/70 text-sm leading-relaxed">{content.summary}</p>
      </header>

      <div className="space-y-10">
        {content.sections.map((section, s) => (
          <section key={s} className="space-y-3">
            <h2 className="font-serif text-2xl text-arcana-accent">{section.heading}</h2>
            {section.paragraphs.map((paragraph, p) => (
              <p key={p} className="font-sans text-arcana-parchment/80 text-sm leading-relaxed">
                {paragraph}
              </p>
            ))}
          </section>
        ))}

        <section className="space-y-3">
          <h2 className="font-serif text-2xl text-arcana-accent">{text.promptsTitle}</h2>
          <ul className="list-disc pl-5 space-y-2 marker:text-arcana-accent/60">
            {content.prompts.map((prompt, p) => (
              <li key={p} className="font-sans text-arcana-parchment/80 text-sm leading-relaxed">
                {prompt}
              </li>
            ))}
          </ul>
        </section>

        {cards.length > 0 && (
          <section className="space-y-3">
            <h2 className="font-serif text-2xl text-arcana-accent">{text.cardsTitle}</h2>
            <ul className="flex flex-wrap gap-2">
              {cards.map((card) => (
                <li key={card.id}>
                  <Link
                    href={`/cards/${card.id}`}
                    className="inline-block font-sans text-xs text-arcana-mist border border-arcana-mist/20 rounded px-2 py-1 hover:text-arcana-accent hover:border-arcana-accent/40 transition-colors"
                  >
                    {cardName(card, language)}
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        )}

        <MarkDone
          lessonId={lesson.id}
          phase={{ title: phase[language].title, lessonIds: phase.lessons }}
          course={LESSONS.map((item) => ({ id: item.id, title: item[language].title }))}
        />

        {lesson.tryReading === true && (
          <Link href="/reading" className={buttonVariants({ size: "lg" })}>
            {text.startReading}
          </Link>
        )}
        {typeof lesson.tryReading === "string" && (
          <Link href={`/reading?${READING_TYPE_PARAM}=${lesson.tryReading}`} className={buttonVariants({ size: "lg" })}>
            {text.tryReadingType.replaceAll("{type}", translations[language].intention.types[lesson.tryReading].label)}
          </Link>
        )}
      </div>

      <nav aria-label={text.pagerLabel} className="flex justify-between mt-14 pt-6 border-t border-arcana-accent/10">
        {prev ? (
          <Link
            href={`/learn/${prev.id}`}
            prefetch={isLockedLesson(prev.id) ? false : undefined}
            className="font-sans text-arcana-muted text-sm hover:text-arcana-mist transition-colors"
          >
            ← {prev[language].title}
          </Link>
        ) : (
          <span />
        )}
        {next ? (
          <Link
            href={`/learn/${next.id}`}
            prefetch={isLockedLesson(next.id) ? false : undefined}
            className="font-sans text-arcana-muted text-sm hover:text-arcana-mist transition-colors"
          >
            {next[language].title} →
          </Link>
        ) : (
          <span />
        )}
      </nav>
    </main>
  );
}
