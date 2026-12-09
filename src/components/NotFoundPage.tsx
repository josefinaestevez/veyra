"use client";

import { LocalizedLink as Link } from "@/components/ui/LocalizedLink";
import { NotFound, buttonVariants } from "@josefinaestevez/ui";
import { HeaderLayout } from "@/components/ui/HeaderLayout";
import { useLanguage } from "@/contexts/LanguageContext";

/** Body of the root not-found page (src/app/not-found.tsx), in the reader's language. */
export function NotFoundPage() {
  const { t } = useLanguage();

  return (
    <HeaderLayout>
      <main className="max-w-2xl mx-auto px-6 py-16">
        <NotFound
          title={t.notFound.title}
          message={t.notFound.message}
          homeLabel={t.notFound.home}
          linkComponent={Link}
        >
          <Link href="/cards" className={buttonVariants({ variant: "ghost" })}>
            {t.notFound.library}
          </Link>
        </NotFound>
      </main>
    </HeaderLayout>
  );
}
