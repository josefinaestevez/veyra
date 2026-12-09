"use client";

import { useEffect, useRef, useState } from "react";
import { LocalizedLink as Link } from "@/components/ui/LocalizedLink";
import { useRouter } from "next/navigation";
import { Button, TextField } from "@josefinaestevez/ui";
import { createClient } from "@/lib/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { useLanguage } from "@/contexts/LanguageContext";
import { authErrorKey, type AuthErrorKey } from "@/lib/auth-errors";
import { MIN_PASSWORD_LENGTH, newPasswordProblem, newPasswordProblemText } from "@/lib/password-reset";
import { RESET_PASSWORD_PATH } from "@/lib/safe-redirect";
import { localizedHref } from "@/lib/localized-href";
import { withCount } from "@/lib/translations";

/** The two sides of /auth/reset-password (#30), in the reader's language. */

const MAIN = "max-w-md mx-auto px-6 py-16 space-y-8";

/** Opens the sign-in window in its reset view, to ask for a new link. */
function RequestNewLinkButton() {
  const { t } = useLanguage();
  const { openAuthModal } = useAuth();
  return (
    <Button variant="primary" onClick={() => openAuthModal(undefined, { view: "reset" })}>
      {t.resetPassword.requestNewLink}
    </Button>
  );
}

/** "Choose a new password", for a reader signed in by the reset link. */
export function ResetPasswordForm() {
  const { t } = useLanguage();
  const [password, setPassword] = useState("");
  const [confirmation, setConfirmation] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [errorKey, setErrorKey] = useState<AuthErrorKey | null>(null);
  const [loading, setLoading] = useState(false);
  const [changed, setChanged] = useState(false);
  const doneHeadingRef = useRef<HTMLHeadingElement>(null);

  // The form is gone once the password is changed: move focus to the new
  // heading so it's read out and the next Tab continues from there.
  useEffect(() => {
    if (changed) doneHeadingRef.current?.focus();
  }, [changed]);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setErrorKey(null);

    const problem = newPasswordProblem(password, confirmation);
    if (problem) {
      setError(newPasswordProblemText(t, problem));
      return;
    }

    setLoading(true);
    try {
      const { error } = await createClient().auth.updateUser({ password });
      if (error) throw error;
      setChanged(true);
    } catch (err) {
      const key = authErrorKey(err);
      setErrorKey(key);
      setError(t.authFeedback.errors[key]);
    } finally {
      setLoading(false);
    }
  }

  if (changed) {
    return (
      <main className={`${MAIN} text-center`}>
        <h1 ref={doneHeadingRef} tabIndex={-1} className="font-serif text-arcana-parchment text-4xl outline-none">
          {t.resetPassword.successTitle}
        </h1>
        <p className="font-sans text-arcana-mist text-sm">{t.resetPassword.successMessage}</p>
        <Link
          href="/"
          className="inline-block font-sans text-xs uppercase tracking-widest text-arcana-accent hover:text-arcana-parchment transition-colors"
        >
          {t.resetPassword.home}
        </Link>
      </main>
    );
  }

  return (
    <main className={MAIN}>
      <header className="space-y-2">
        <h1 className="font-serif text-arcana-parchment text-4xl">{t.resetPassword.title}</h1>
        <p className="font-sans text-arcana-muted text-sm">{t.resetPassword.subtitle}</p>
      </header>

      {/* noValidate: the checks below explain problems in the reader's
          language and announce them, instead of the browser's bubbles. */}
      <form onSubmit={handleSubmit} noValidate className="space-y-4">
        <TextField
          id="new-password"
          type="password"
          label={t.resetPassword.newPassword}
          autoComplete="new-password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          hint={withCount(t.resetPassword.passwordHint, MIN_PASSWORD_LENGTH)}
          minLength={MIN_PASSWORD_LENGTH}
          required
          inputClassName="rounded-xl"
        />
        <TextField
          id="confirm-new-password"
          type="password"
          label={t.resetPassword.confirmPassword}
          autoComplete="new-password"
          value={confirmation}
          onChange={(e) => setConfirmation(e.target.value)}
          minLength={MIN_PASSWORD_LENGTH}
          required
          inputClassName="rounded-xl"
        />

        {error && (
          <p role="alert" className="font-sans text-arcana-danger text-sm">
            {error}
          </p>
        )}

        <Button type="submit" variant="primary" className="w-full" isLoading={loading} disabled={loading}>
          {t.resetPassword.save}
        </Button>
      </form>

      {/* The reset link's session is gone: the way forward is a new link. */}
      {errorKey === "sessionExpired" && (
        <div className="text-center">
          <RequestNewLinkButton />
        </div>
      )}
    </main>
  );
}

/**
 * The link was invalid, used or expired, or opened in another browser (PKCE
 * needs the browser that asked for it), or the reader isn't signed in.
 */
export function ResetLinkExpired({ signedIn }: { signedIn: boolean }) {
  const { t, language } = useLanguage();
  const { user } = useAuth();
  const router = useRouter();

  // Signed in here from the window (not by a reset link): the page can now
  // offer the form, so render it again on the server without the error flag.
  useEffect(() => {
    if (user && !signedIn) {
      router.replace(localizedHref(RESET_PASSWORD_PATH, language));
      router.refresh();
    }
  }, [user, signedIn, router, language]);

  return (
    <main className={`${MAIN} text-center`}>
      <p className="font-serif text-arcana-mist/40 text-2xl" aria-hidden="true">
        ✦
      </p>
      <h1 className="font-serif text-arcana-parchment text-3xl">{t.resetPassword.expiredTitle}</h1>
      <p className="font-sans text-arcana-muted text-sm">{t.resetPassword.expiredMessage}</p>
      <RequestNewLinkButton />
    </main>
  );
}
