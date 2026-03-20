"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { LanguageSwitcher } from "./LanguageSwitcher";
import { NavLink } from "./NavLink";
import { useAuth } from "@/contexts/AuthContext";

export function Header() {
  const pathname = usePathname();
  const isLearn = pathname.startsWith("/the-tarot");
  const { user, isLoadingAuth, openAuthModal, signOut } = useAuth();

  return (
    <header className="fixed top-0 left-0 right-0 z-50 flex items-center justify-between px-6 py-4 border-b border-arcana-gold/10 bg-arcana-ink/80 backdrop-blur-sm">
      <Link
        href="/"
        className="flex items-center gap-2 group"
        aria-label="Veyra — return to home"
      >
        <span className="font-serif text-arcana-gold/60 text-lg select-none group-hover:text-arcana-gold transition-colors">
          ✦
        </span>
        <span className="font-serif text-arcana-parchment text-xl tracking-wide group-hover:text-arcana-gold transition-colors">
          Veyra
        </span>
      </Link>

      <div className="flex items-center gap-6">
        {!isLearn && <NavLink href="/the-tarot">The Tarot</NavLink>}
        {pathname !== "/feedback" && <NavLink href="/feedback">Feedback</NavLink>}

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

        <LanguageSwitcher />
      </div>
    </header>
  );
}
