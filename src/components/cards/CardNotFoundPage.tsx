"use client";

import Link from "next/link";
import { NotFound } from "@josefinaestevez/ui";
import { useLanguage } from "@/contexts/LanguageContext";

/** Body of the unknown-card page (src/app/the-tarot/[id]/not-found.tsx). The tarot layout already adds the header. */
export function CardNotFoundPage() {
  const { t } = useLanguage();

  return (
    <main className="max-w-2xl mx-auto px-6 py-16">
      <NotFound
        title={t.cards.notFound}
        message={t.notFound.message}
        homeLabel={t.cards.back}
        homeHref="/the-tarot"
        linkComponent={Link}
      />
    </main>
  );
}
