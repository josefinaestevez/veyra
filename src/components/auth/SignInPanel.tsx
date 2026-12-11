"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/contexts/AuthContext";
import { useLanguage } from "@/contexts/LanguageContext";
import type { AuthModalView } from "@/lib/auth-modal";
import { authModalLabels } from "@/lib/translations";
import { AuthForm, type AuthFormReturn } from "./AuthForm";

/**
 * The sign-in page's form (#211). Signing in here, or from the header, takes
 * the reader to `returnTo`. Google sign-in and the sign-up confirmation link
 * come back to it through the auth callback.
 */
export function SignInPanel({ returnTo, signInFailed }: { returnTo: string; signInFailed: boolean }) {
  const { t } = useLanguage();
  const router = useRouter();
  const { user } = useAuth();
  const [view, setView] = useState<AuthModalView>("signin");
  const labels = authModalLabels(t, view);
  const [formReturn] = useState<AuthFormReturn>(() => ({ prepare: () => returnTo }));

  useEffect(() => {
    if (user) router.replace(returnTo);
  }, [user, router, returnTo]);

  return (
    <div className="space-y-8 text-center">
      <header className="space-y-2">
        <span aria-hidden className="block text-sm text-arcana-accent/60">
          ✦
        </span>
        <h1 className="font-serif text-arcana-parchment text-3xl">{labels.title}</h1>
        <p className="font-sans text-arcana-muted text-sm">{labels.subtitle}</p>
      </header>
      {signInFailed && !user && (
        <p role="alert" className="font-sans text-arcana-danger text-sm">
          {t.home.authError}
        </p>
      )}
      <AuthForm view={view} onViewChange={setView} authReturn={formReturn} />
    </div>
  );
}
