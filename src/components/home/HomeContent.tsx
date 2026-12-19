"use client";

import { Suspense } from "react";
import { LocalizedLink as Link } from "@/components/ui/LocalizedLink";
import { buttonVariants, NavLink } from "@josefinaestevez/ui";
import { useLanguage } from "@/contexts/LanguageContext";
import { useAuth } from "@/contexts/AuthContext";
import { AuthErrorNotice } from "@/components/auth/AuthErrorNotice";

export function HomeContent() {
  const { t } = useLanguage();
  const { user, isLoadingAuth, openAuthModal, signOut } = useAuth();

  return (
    <main className="flex flex-1 flex-col items-center justify-center px-6 py-12 text-center">
      {/* Top nav */}
      <div className="absolute top-6 right-6 flex items-center gap-6">
        <NavLink href="/learn" linkComponent={Link}>
          {t.lessons.title}
        </NavLink>
        <NavLink href="/cards" linkComponent={Link}>
          {t.cards.title}
        </NavLink>
        {!isLoadingAuth && user && (
          <NavLink href="/journal" linkComponent={Link}>
            {t.header.journal}
          </NavLink>
        )}
        {/* One button for both states, so it keeps focus when the sign-in
            window closes after signing in (as in the header). */}
        {!isLoadingAuth && (
          <button
            onClick={user ? () => signOut() : () => openAuthModal()}
            className="focus-ring rounded-sm font-text text-text-muted text-xs uppercase tracking-widest hover:text-text-secondary transition-colors"
          >
            {user ? t.header.signOut : t.header.signIn}
          </button>
        )}
      </div>

      {/* useSearchParams needs a Suspense boundary to keep the page prerenderable. */}
      <Suspense fallback={null}>
        <AuthErrorNotice />
      </Suspense>

      <div aria-hidden="true" className="mb-8 text-text/50 text-5xl font-display select-none">
        ✦
      </div>

      {/* The wordmark: Lucero in Cormorant, TAROT small and widely spaced in slate underneath. */}
      <h1 className="mb-5 flex flex-col items-center font-display text-6xl tracking-wide text-text sm:text-7xl">
        Lucero{" "}
        {/* The left padding balances the spacing letter-spacing adds after the last letter, so TAROT stays centred. */}
        <span className="mt-2 pl-[0.5em] font-text text-xs uppercase tracking-[0.5em] text-text-muted sm:text-sm">
          Tarot
        </span>
      </h1>

      <p className="font-display text-text/80 text-xl sm:text-2xl mb-5 max-w-sm italic">{t.home.tagline}</p>

      <p className="font-text text-text-muted text-sm max-w-sm leading-relaxed mb-10">{t.home.description}</p>

      <Link href="/reading" className={buttonVariants({ size: "lg" })}>
        {t.home.cta}
      </Link>

      <p className="mt-10 font-text text-text-muted text-xs max-w-xs">{t.home.footerNote}</p>

      <p className="mt-3 font-text text-text-muted text-xs max-w-xs">{t.home.privacyNote}</p>
    </main>
  );
}
