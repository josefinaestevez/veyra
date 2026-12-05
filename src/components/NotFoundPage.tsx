"use client";

import { HeaderLayout } from "@/components/ui/HeaderLayout";
import { NotFoundContent } from "@/components/NotFoundContent";
import { useLanguage } from "@/contexts/LanguageContext";

/** Body of the root not-found page (src/app/not-found.tsx), in the reader's language. */
export function NotFoundPage() {
  const { t } = useLanguage();

  return (
    <HeaderLayout>
      <main className="max-w-2xl mx-auto px-6 py-16">
        <NotFoundContent
          title={t.notFound.title}
          message={t.notFound.message}
          homeLabel={t.notFound.home}
          homeHref="/"
          secondaryLabel={t.notFound.library}
          secondaryHref="/the-tarot"
        />
      </main>
    </HeaderLayout>
  );
}
