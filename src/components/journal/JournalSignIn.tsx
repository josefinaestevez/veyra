"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@josefinaestevez/ui";
import { useAuth } from "@/contexts/AuthContext";
import { useLanguage } from "@/contexts/LanguageContext";

/**
 * Shown on journal pages to visitors who are signed out, instead of sending
 * them away. Once a session exists (from this button or the header), the page
 * is rendered again on the server, now with the reader's journal.
 */
export function JournalSignIn() {
  const { t } = useLanguage();
  const router = useRouter();
  const { user, openAuthModal } = useAuth();

  useEffect(() => {
    if (user) router.refresh();
  }, [user, router]);

  return (
    <div className="text-center py-20 space-y-6">
      <p className="font-serif text-arcana-mist/40 text-2xl" aria-hidden="true">
        ✦
      </p>
      <p className="font-sans text-arcana-muted text-sm">{t.journal.signInPrompt}</p>
      <Button variant="primary" onClick={() => openAuthModal()}>
        {t.header.signIn}
      </Button>
    </div>
  );
}
