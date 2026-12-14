"use client";

import { LocalizedLink as Link } from "@/components/ui/LocalizedLink";
import { usePathname } from "next/navigation";
import { Header as SharedHeader, type HeaderNavItem } from "@josefinaestevez/ui";
import { useAuth } from "@/contexts/AuthContext";
import { useLanguage } from "@/contexts/LanguageContext";
import { stripLanguagePrefix } from "@/lib/localized-href";

export function Header() {
  // The page's own path: the /es prefix does not change which section it is.
  const pathname = stripLanguagePrefix(usePathname());
  const { user, isLoadingAuth, openAuthModal, signOut } = useAuth();
  const { t } = useLanguage();

  const items: HeaderNavItem<typeof Link>[] = [];
  if (!pathname.startsWith("/learn")) {
    items.push({ href: "/learn", label: t.lessons.title });
  }
  if (pathname !== "/cards" && !pathname.startsWith("/cards/")) {
    items.push({ href: "/cards", label: t.cards.title });
  }
  if (!isLoadingAuth && user && !pathname.startsWith("/journal")) {
    items.push({ href: "/journal", label: t.header.journal });
  }

  return (
    <SharedHeader
      fixed
      brand={
        <>
          <span
            aria-hidden="true"
            className="select-none text-lg text-arcana-parchment/60 transition-colors group-hover:text-arcana-parchment"
          >
            ✦
          </span>
          {/* Bone, like the star: the shared header turns the brand to the accent on hover. */}
          <span className="text-arcana-parchment">Lucero</span>
          <span className="font-sans text-[0.6rem] uppercase tracking-[0.3em] text-arcana-muted"> Tarot</span>
        </>
      }
      brandLabel={t.header.homeLabel}
      linkComponent={Link}
      items={items}
      actions={
        !isLoadingAuth && (
          <button
            type="button"
            onClick={user ? signOut : () => openAuthModal()}
            className="shrink-0 rounded-sm font-sans text-xs uppercase tracking-widest text-arcana-muted transition-colors hover:text-arcana-mist focus-ring"
          >
            {user ? t.header.signOut : t.header.signIn}
          </button>
        )
      }
    />
  );
}
