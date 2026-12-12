import type { Metadata } from "next";
import { LocalizedLink as Link } from "@/components/ui/LocalizedLink";
import { cardVariants } from "@josefinaestevez/ui";
import { LESSONS, PHASES, getLesson, type Lesson } from "@/constants/lessons";
import { isLockedLesson } from "@/constants/lesson-access";
import {
  LessonDoneMark,
  PhaseProgress,
  ProgressSummary,
  SignInToOpenMark,
} from "@/components/lessons/LessonProgressViews";
import { PracticeRhythm } from "@/components/lessons/PracticeRhythm";
import { alternatesFor, openGraphFor, twitterFor } from "@/lib/alternates";
import { getRequestLanguage } from "@/lib/request-language";
import { translations, type Language } from "@/lib/translations";

export async function generateMetadata(): Promise<Metadata> {
  const language = await getRequestLanguage();
  const { lessons } = translations[language];
  return {
    title: lessons.title,
    description: lessons.metaDescription,
    alternates: alternatesFor("/learn", language),
    openGraph: openGraphFor("/learn", language, { title: lessons.title, description: lessons.metaDescription }),
    twitter: twitterFor({ title: lessons.title, description: lessons.metaDescription }),
  };
}

// Rendered on each request, in the reader's language.
export default async function LearnPage() {
  const language = await getRequestLanguage();
  const text = translations[language].lessons;

  return (
    <main className="min-h-screen px-6 py-16 max-w-3xl mx-auto">
      <div className="text-center mb-12 space-y-3">
        <p className="font-sans text-arcana-accent text-xs uppercase tracking-widest">{text.subtitle}</p>
        <h1 className="font-serif text-5xl text-arcana-parchment">{text.title}</h1>
      </div>

      <div className="mb-6 text-center empty:hidden">
        <ProgressSummary course={LESSONS.map((lesson) => ({ id: lesson.id, title: lesson[language].title }))} />
      </div>
      <PracticeRhythm className="mb-10 text-center space-y-1" />

      <ol className="space-y-14">
        {PHASES.map((phase, phaseIndex) => {
          const lessons = phase.lessons.flatMap((id) => getLesson(id) ?? []);
          const open = !phase.lessons.some(isLockedLesson);
          return (
            <li key={phase.id}>
              <section aria-labelledby={`phase-${phase.id}`} className="space-y-4">
                <header className="space-y-1">
                  <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
                    <p className="font-sans text-arcana-accent text-xs uppercase tracking-widest">
                      {text.phaseLabel} {phaseIndex + 1} · {open ? text.phaseOpen : text.phaseAccount}
                    </p>
                    <PhaseProgress lessonIds={phase.lessons} />
                  </div>
                  <h2 id={`phase-${phase.id}`} className="font-serif text-3xl text-arcana-parchment">
                    {phase[language].title}
                  </h2>
                  <p className="font-sans text-arcana-parchment/70 text-sm leading-relaxed">
                    {phase[language].summary}
                  </p>
                </header>
                <ol className="space-y-4">
                  {lessons.map((lesson) => (
                    <LessonItem key={lesson.id} lesson={lesson} language={language} />
                  ))}
                </ol>
              </section>
            </li>
          );
        })}
      </ol>
    </main>
  );
}

function LessonItem({ lesson, language }: { lesson: Lesson; language: Language }) {
  const text = translations[language].lessons;
  return (
    <li>
      <Link
        href={`/learn/${lesson.id}`}
        // A prefetch made while signed out would cache the sign-in redirect,
        // and signing in from the header doesn't reload the page.
        prefetch={isLockedLesson(lesson.id) ? false : undefined}
        className={cardVariants({
          variant: "muted",
          className:
            "group block space-y-2 p-5 sm:p-6 hover:border-arcana-accent/30 hover:bg-white/[0.04] transition-all",
        })}
      >
        <div className="flex items-center justify-between gap-4">
          <p className="font-sans text-arcana-accent text-[10px] uppercase tracking-widest">
            {text.lessonLabel} {LESSONS.indexOf(lesson) + 1}
          </p>
          <LessonDoneMark lessonId={lesson.id} />
          {isLockedLesson(lesson.id) && <SignInToOpenMark />}
        </div>
        <h3 className="font-serif text-2xl text-arcana-parchment group-hover:text-arcana-accent transition-colors">
          {lesson[language].title}
        </h3>
        <p className="font-sans text-arcana-parchment/70 text-sm leading-relaxed">{lesson[language].summary}</p>
      </Link>
    </li>
  );
}
