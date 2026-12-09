import type { Metadata } from "next";
import { translations } from "@/lib/translations";
import { getRequestLanguage } from "@/lib/request-language";
import { LessonNotFoundPage } from "@/components/lessons/LessonNotFoundPage";

export async function generateMetadata(): Promise<Metadata> {
  const { pageMeta } = translations[await getRequestLanguage()];
  return { ...pageMeta.lessonNotFound };
}

/** Unknown lesson id. */
export default function LessonNotFound() {
  return <LessonNotFoundPage />;
}
