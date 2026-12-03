"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Header as SharedHeader, type HeaderNavItem } from "@josefinaestevez/ui";
import { useAuth } from "@/contexts/AuthContext";

export function Header() {
  const pathname = usePathname();
  const { user, isLoadingAuth, openAuthModal, signOut } = useAuth();

  const items: HeaderNavItem<typeof Link>[] = [];
  if (!pathname.startsWith("/the-tarot")) {
    items.push({ href: "/the-tarot", label: "The Tarot" });
  }
  if (!isLoadingAuth && user && !pathname.startsWith("/journal")) {
    items.push({ href: "/journal", label: "Journal" });
  }

  return (
    <SharedHeader
      fixed
      className="max-sm:gap-3 max-sm:px-4 max-sm:[&>div]:gap-3 max-sm:[&_ul]:gap-3"
      brand={
        <>
          <span aria-hidden="true" className="select-none text-lg text-arcana-accent/60 transition-colors group-hover:text-arcana-accent">
            ✦
          </span>
          Veyra
        </>
      }
      brandLabel="Veyra — return to home"
      linkComponent={Link}
      items={items}
      actions={!isLoadingAuth && (
        <button
          type="button"
          onClick={user ? signOut : () => openAuthModal()}
          className="shrink-0 rounded-sm font-sans text-xs uppercase tracking-widest text-arcana-mist/80 transition-colors hover:text-arcana-mist focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-arcana-accent/60"
        >
          {user ? "Sign out" : "Sign in"}
        </button>
      )}
    />
  );
}
