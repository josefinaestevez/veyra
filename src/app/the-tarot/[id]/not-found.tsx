"use client";

import { NotFoundContent } from "@/components/NotFoundContent";
import { useLanguage } from "@/contexts/LanguageContext";

/** Unknown card id. The tarot layout already adds the header. */
export default function CardNotFound() {
  const { t } = useLanguage();

  return (
    <main className="max-w-2xl mx-auto px-6 py-16">
      <NotFoundContent
        title={t.learn.notFound}
        message={t.notFound.message}
        homeLabel={t.learn.back}
        homeHref="/the-tarot"
      />
    </main>
  );
}
