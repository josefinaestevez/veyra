"use client";

import { LocalizedLink as Link } from "@/components/ui/LocalizedLink";
import { NotFound } from "@josefinaestevez/ui";
import { useLanguage } from "@/contexts/LanguageContext";

/** Body of the unknown-lesson page (src/app/learn/[lesson]/not-found.tsx). The learn layout already adds the header. */
export function LessonNotFoundPage() {
  const { t } = useLanguage();

  return (
    <main className="max-w-2xl mx-auto px-6 py-16">
      <NotFound
        title={t.lessons.notFound}
        message={t.notFound.message}
        homeLabel={t.lessons.back}
        homeHref="/learn"
        linkComponent={Link}
      />
    </main>
  );
}
