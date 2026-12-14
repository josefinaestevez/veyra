"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/contexts/AuthContext";
import { useLanguage } from "@/contexts/LanguageContext";
import { createClient } from "@/lib/supabase/client";
import { confirmedUser } from "@/lib/supabase/session-state";
import type { AuthModalView } from "@/lib/auth-modal";
import { authModalLabels } from "@/lib/translations";
import { AuthForm, type AuthFormReturn } from "./AuthForm";

/**
 * The sign-in page's form (#211). Signing in here, or from the header, takes
 * the reader to `returnTo`. Google and Apple sign-in and the sign-up confirmation link
 * come back to it through the auth callback.
 */
export function SignInPanel({ returnTo, signInFailed }: { returnTo: string; signInFailed: boolean }) {
  const { t } = useLanguage();
  const router = useRouter();
  const { user, isLoadingAuth } = useAuth();
  const [view, setView] = useState<AuthModalView>("signin");
  const labels = authModalLabels(t, view);
  const formReturn = useMemo<AuthFormReturn>(() => ({ prepare: () => returnTo, here: () => returnTo }), [returnTo]);

  // Move on once the server accepts the session. The session the browser
  // reports first comes from the cookie, unchecked: a revoked one would bounce
  // the reader between the private page and this one.
  useEffect(() => {
    if (!user || isLoadingAuth) return;
    let cancelled = false;
    createClient()
      .auth.getUser()
      .then(({ data }) => {
        if (!cancelled && confirmedUser(data.user)) router.replace(returnTo);
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [user, isLoadingAuth, router, returnTo]);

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
