"use client";

import { LocalizedLink as Link } from "@/components/ui/LocalizedLink";
import { NotFound } from "@josefinaestevez/ui";
import { useLanguage } from "@/contexts/LanguageContext";

/** Body of the unknown-card page (src/app/cards/[id]/not-found.tsx). The cards layout already adds the header. */
export function CardNotFoundPage() {
  const { t } = useLanguage();

  return (
    <main className="max-w-2xl mx-auto px-6 py-16">
      <NotFound
        title={t.cards.notFound}
        message={t.notFound.message}
        homeLabel={t.cards.back}
        homeHref="/cards"
        linkComponent={Link}
      />
    </main>
  );
}
