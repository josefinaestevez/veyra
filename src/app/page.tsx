"use client";

import Link from "next/link";
import { Button } from "@/components/ui/Button";
import { LanguageSwitcher } from "@/components/ui/LanguageSwitcher";
import { useLanguage } from "@/contexts/LanguageContext";

export default function Home() {
  const { t } = useLanguage();

  return (
    <main className="flex flex-1 flex-col items-center justify-center min-h-screen px-6 py-20 text-center">
      {/* Top nav — language switcher + learn link */}
      <div className="absolute top-6 right-6 flex items-center gap-6">
        <Link
          href="/the-tarot"
          className="font-sans text-arcana-mist/60 text-xs uppercase tracking-widest hover:text-arcana-mist transition-colors"
        >
          {t.learn.title}
        </Link>
        <Link
          href="/feedback"
          className="font-sans text-arcana-mist/60 text-xs uppercase tracking-widest hover:text-arcana-mist transition-colors"
        >
          Feedback
        </Link>
        <LanguageSwitcher />
      </div>

      <div className="mb-8 text-arcana-gold/40 text-5xl font-serif select-none">✦</div>

      <h1 className="font-serif text-6xl sm:text-7xl text-arcana-parchment tracking-wide mb-4">
        Veyra
      </h1>

      <p className="font-serif text-arcana-parchment/80 text-xl sm:text-2xl mb-5 max-w-sm italic">
        {t.home.tagline}
      </p>

      <p className="font-sans text-arcana-mist/70 text-sm max-w-sm leading-relaxed mb-10">
        {t.home.description}
      </p>

      <Link href="/reading">
        <Button size="lg">{t.home.cta}</Button>
      </Link>

      <p className="mt-16 font-sans text-arcana-mist/40 text-xs max-w-xs">
        {t.home.footerNote}
      </p>
    </main>
  );
}
