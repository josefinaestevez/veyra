"use client";

import { Suspense } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/Button";
import { NavLink } from "@/components/ui/NavLink";
import { useLanguage } from "@/contexts/LanguageContext";
import { useAuth } from "@/contexts/AuthContext";
import { AuthErrorNotice } from "@/components/auth/AuthErrorNotice";

export default function Home() {
  const { t } = useLanguage();
  const { user, isLoadingAuth, openAuthModal, signOut } = useAuth();

  return (
    <main className="flex flex-1 flex-col items-center justify-center px-6 py-12 text-center">
      {/* Top nav — language switcher + learn link */}
      <div className="absolute top-6 right-6 flex items-center gap-6">
        <NavLink href="/the-tarot">{t.learn.title}</NavLink>
        {!isLoadingAuth && (
          user ? (
            <>
              <NavLink href="/journal">Journal</NavLink>
              <button
                onClick={() => signOut()}
                className="font-sans text-arcana-mist/60 text-xs uppercase tracking-widest hover:text-arcana-mist transition-colors"
              >
                Sign out
              </button>
            </>
          ) : (
            <button
              onClick={() => openAuthModal()}
              className="font-sans text-arcana-mist/60 text-xs uppercase tracking-widest hover:text-arcana-mist transition-colors"
            >
              Sign in
            </button>
          )
        )}
      </div>

      {/* useSearchParams needs a Suspense boundary to keep the page prerenderable. */}
      <Suspense fallback={null}>
        <AuthErrorNotice />
      </Suspense>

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

      <p className="mt-10 font-sans text-arcana-mist/40 text-xs max-w-xs">
        {t.home.footerNote}
      </p>

      <p className="mt-3 font-sans text-arcana-mist/40 text-xs max-w-xs">
        {t.home.privacyNote}
      </p>
    </main>
  );
}
