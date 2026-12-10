import type { Metadata } from "next";
import { LocalizedLink as Link } from "@/components/ui/LocalizedLink";
import { cardVariants } from "@josefinaestevez/ui";
import { LESSONS } from "@/constants/lessons";
import { LessonDoneMark, ProgressSummary } from "@/components/lessons/LessonProgressViews";
import { alternatesFor, openGraphFor, twitterFor } from "@/lib/alternates";
import { getRequestLanguage } from "@/lib/request-language";
import { translations } from "@/lib/translations";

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
        <ProgressSummary lessonIds={LESSONS.map((lesson) => lesson.id)} />
      </div>

      <ol className="space-y-4">
        {LESSONS.map((lesson, index) => (
          <li key={lesson.id}>
            <Link
              href={`/learn/${lesson.id}`}
              className={cardVariants({
                variant: "muted",
                className:
                  "group block space-y-2 p-5 sm:p-6 hover:border-arcana-accent/30 hover:bg-white/[0.04] transition-all",
              })}
            >
              <div className="flex items-center justify-between gap-4">
                <p className="font-sans text-arcana-accent text-[10px] uppercase tracking-widest">
                  {text.lessonLabel} {index + 1}
                </p>
                <LessonDoneMark lessonId={lesson.id} />
              </div>
              <p className="font-serif text-2xl text-arcana-parchment group-hover:text-arcana-accent transition-colors">
                {lesson[language].title}
              </p>
              <p className="font-sans text-arcana-parchment/70 text-sm leading-relaxed">{lesson[language].summary}</p>
            </Link>
          </li>
        ))}
      </ol>
    </main>
  );
}
