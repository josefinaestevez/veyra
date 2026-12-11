"use client";

import { useState } from "react";
import { useAuth } from "@/contexts/AuthContext";
import { useLanguage } from "@/contexts/LanguageContext";
import type { AuthModalView } from "@/lib/auth-modal";
import { authModalLabels } from "@/lib/translations";
import { Dialog } from "@josefinaestevez/ui";
import { AuthForm, type AuthFormReturn } from "./AuthForm";

/**
 * The sign-in window, for actions on public pages such as saving a reading.
 * Private pages send signed-out visitors to the sign-in page instead (#211).
 * It is mounted only while open, so the form starts fresh each time it opens.
 */
export function AuthModal() {
  const { isAuthModalOpen } = useAuth();
  return isAuthModalOpen ? <AuthDialog /> : null;
}

/**
 * The shared `Dialog` (a native modal <dialog>) does the window: it makes the
 * rest of the page inert, closes on Escape, the close button or a click on the
 * backdrop, and returns focus to the element that opened it.
 */
function AuthDialog() {
  const { closeAuthModal, authReturn, authModalView, authModalSaves } = useAuth();
  const { t: text } = useLanguage();
  const [view, setView] = useState<AuthModalView>(authModalView);
  const labels = authModalLabels(text, view, authModalSaves);
  // Sign-in that leaves the page comes back to it, with what the pending action kept.
  const [formReturn] = useState<AuthFormReturn>(() => ({
    prepare: (via) => authReturn.prepareReturn(via) ?? `${window.location.pathname}${window.location.search}`,
    here: () => `${window.location.pathname}${window.location.search}`,
    settleSignUp: authReturn.settleSignUp,
    abandon: authReturn.abandonReturn,
  }));

  return (
    <Dialog
      open
      onOpenChange={(open) => {
        if (!open) closeAuthModal();
      }}
      title={
        <>
          <span aria-hidden className="block text-sm text-arcana-accent/60">
            ✦
          </span>
          {labels.title}
        </>
      }
      description={labels.subtitle}
      closeLabel={text.authModal.close}
      className="max-w-sm text-center"
    >
      <AuthForm view={view} onViewChange={setView} authReturn={formReturn} onLeave={closeAuthModal} />
    </Dialog>
  );
}
