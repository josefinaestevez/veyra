"use client";

import { useId, useState, useEffect, useRef } from "react";
import { LocalizedLink as Link } from "@/components/ui/LocalizedLink";
import { createClient } from "@/lib/supabase/client";
import { useLanguage } from "@/contexts/LanguageContext";
import { authCallbackUrl, RESET_PASSWORD_PATH } from "@/lib/safe-redirect";
import { localizedHref } from "@/lib/localized-href";
import { authErrorKey } from "@/lib/auth-errors";
import { isConfirmed } from "@/lib/supabase/session-state";
import type { AuthModalView, AuthReturnVia } from "@/lib/auth-modal";
import { authModalLabels } from "@/lib/translations";
import { appleSignInEnabled, type OAuthProvider } from "@/lib/sign-in-method";
import { Button, TextField } from "@josefinaestevez/ui";

type Tab = Exclude<AuthModalView, "reset">;

/** Set at build time, once the Apple provider is set up in Supabase (#246). */
const SHOW_APPLE = appleSignInEnabled(process.env.NEXT_PUBLIC_APPLE_SIGN_IN);
const TABS: Tab[] = ["signup", "signin"];

/**
 * Where sign-in comes back to when it continues outside the page (Google,
 * Apple, or the link in a confirmation email), and what to do with whatever was kept for
 * that return. The sign-in window keeps a pending action; the sign-in page
 * only returns to the page it was asked for.
 */
export interface AuthFormReturn {
  /** Called right before sign-in leaves the page; returns the path to come back to. */
  prepare: (via: AuthReturnVia) => string;
  /**
   * The path a confirmation email sent again from the sign-in tab comes back
   * to (#224). Nothing is kept for it: the action that sign-up kept, if any,
   * belongs to the link sent then.
   */
  here: () => string;
  /** An email sign-up has answered (see AuthModalController.settleSignUp). */
  settleSignUp?: (result: { userId: string | null; signedIn: boolean } | null) => void;
  /** Google or Apple sign-in could not start: nothing kept for the return is needed. */
  abandon?: () => void;
}

interface AuthFormProps {
  /** What the form shows; the caller owns it, since its title follows it. */
  view: AuthModalView;
  onViewChange: (view: AuthModalView) => void;
  authReturn: AuthFormReturn;
  /** Runs when the privacy link is followed (the window closes). */
  onLeave?: () => void;
}

/**
 * The sign-in form: Google and Apple, the sign-up / sign-in tabs and the password reset
 * view. The sign-in window (AuthModal) and the sign-in page (#211) both show
 * it. A successful sign-in is noticed by AuthContext (onAuthStateChange), which
 * closes the window; the sign-in page then moves on to its return path.
 */
export function AuthForm({ view, onViewChange, authReturn, onLeave }: AuthFormProps) {
  const { t: text, language } = useLanguage();
  const rootRef = useRef<HTMLDivElement>(null);
  const focusEmailAfterSwitch = useRef(false);
  const tabIds = useId();
  const tabId = (t: Tab) => `${tabIds}-${t}`;
  const panelId = `${tabIds}-panel`;

  // The tabs' state; the reset view is reached from (and returns to) sign-in.
  const tab: Tab = view === "reset" ? "signin" : view;
  const isReset = view === "reset";
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  // An account waiting for its email to be confirmed (#224): the email it was
  // asked for and where its link returns to, so the email can be sent again.
  const [unconfirmed, setUnconfirmed] = useState<{ email: string; returnTo: string } | null>(null);
  const [resending, setResending] = useState(false);

  // Switching to or from the reset view removes the control that had focus
  // ("Forgot password?" or "Back to sign in"): move it to the email field,
  // which is where the reader continues, instead of losing it to the page.
  useEffect(() => {
    if (!focusEmailAfterSwitch.current) return;
    focusEmailAfterSwitch.current = false;
    rootRef.current?.querySelector<HTMLInputElement>('input[type="email"]')?.focus();
  }, [view]);

  function switchView(next: AuthModalView) {
    focusEmailAfterSwitch.current = next === "reset" || view === "reset";
    onViewChange(next);
    setError(null);
    setMessage(null);
    setUnconfirmed(null);
  }

  // Tab pattern: the arrow keys (and Home/End) move between the two tabs and
  // select the one they land on, as the whole form below changes with it.
  function handleTabKeyDown(e: React.KeyboardEvent<HTMLButtonElement>, focused: Tab) {
    // Leave modified keys (Alt+ArrowLeft is Back) to the browser.
    if (e.altKey || e.ctrlKey || e.metaKey || e.shiftKey) return;
    // From the focused tab, which a pointer or screen reader may have moved off the selected one.
    const index = TABS.indexOf(focused);
    const next = {
      ArrowRight: TABS[(index + 1) % TABS.length],
      ArrowLeft: TABS[(index - 1 + TABS.length) % TABS.length],
      Home: TABS[0],
      End: TABS[TABS.length - 1],
    }[e.key];
    if (!next) return;
    e.preventDefault();
    // Selecting the tab that is already selected changes nothing: keep any message showing.
    if (next !== tab) switchView(next);
    document.getElementById(tabId(next))?.focus();
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setMessage(null);
    setUnconfirmed(null);
    setLoading(true);

    try {
      const supabase = createClient();
      if (isReset) {
        // The link goes through the auth callback, which signs the reader in
        // with a recovery session and opens the reset page. PKCE keeps the
        // code verifier in this browser, so the link only works here.
        const { error } = await supabase.auth.resetPasswordForEmail(email, {
          redirectTo: authCallbackUrl(window.location.origin, localizedHref(RESET_PASSWORD_PATH, language)),
        });
        if (error) throw error;
        // Supabase answers the same for an email without an account, and so
        // does this message, so it never tells who has an account.
        setMessage(text.authModal.resetSent);
      } else if (tab === "signup") {
        // The confirmation link goes through the auth callback, which signs the
        // reader in and brings them back, usually in a new tab: keep what the
        // return needs for that tab.
        const returnTo = authReturn.prepare("email");
        let result: Awaited<ReturnType<typeof supabase.auth.signUp>> | null = null;
        try {
          result = await supabase.auth.signUp({
            email,
            password,
            options: { emailRedirectTo: authCallbackUrl(window.location.origin, returnTo) },
          });
        } finally {
          // Ties what was kept to the new account, or drops it if not needed.
          // A stand-in user (see below) is no account: nothing kept is needed.
          authReturn.settleSignUp?.(
            !result || result.error || isStandIn(result.data.user)
              ? null
              : {
                  userId: result.data.user?.id ?? null,
                  // A session whose email isn't confirmed is no sign-in (see below).
                  signedIn: Boolean(result.data.session) && isConfirmed(result.data.user),
                }
          );
        }
        const { data, error } = result;
        if (error) throw error;
        // With "Confirm email" on, Supabase doesn't say that a confirmed
        // account already has this email: it answers with a stand-in user
        // with no identities, and sends nothing.
        if (isStandIn(data.user)) throw { code: "user_already_exists" };
        // With a confirmed session the reader is signed in (see AuthContext);
        // otherwise the email still has to be confirmed.
        if (!data.session || !isConfirmed(data.user)) {
          // Only if "Confirm email" is ever off: the server won't accept this
          // session, so don't keep it (#224).
          if (data.session) await supabase.auth.signOut({ scope: "local" });
          setMessage(text.authModal.checkEmail);
          setUnconfirmed({ email, returnTo });
        }
      } else {
        const { data, error } = await supabase.auth.signInWithPassword({ email, password });
        if (error) throw error;
        // Only if "Confirm email" is ever off: the server won't accept this
        // session, so don't keep it (#224).
        if (!isConfirmed(data.user)) {
          await supabase.auth.signOut({ scope: "local" });
          throw { code: "email_not_confirmed" };
        }
        // onAuthStateChange in AuthContext handles what comes next.
      }
    } catch (err) {
      const key = authErrorKey(err);
      setError(text.authFeedback.errors[key]);
      if (key === "emailNotConfirmed") setUnconfirmed({ email, returnTo: authReturn.here() });
    } finally {
      setLoading(false);
    }
  }

  // Sends the confirmation email again. Supabase answers the same whether or
  // not the address has an unconfirmed account, and so does this message.
  async function handleResend() {
    if (!unconfirmed) return;
    setError(null);
    setMessage(null);
    setResending(true);
    try {
      const { error } = await createClient().auth.resend({
        type: "signup",
        email: unconfirmed.email,
        options: { emailRedirectTo: authCallbackUrl(window.location.origin, unconfirmed.returnTo) },
      });
      if (error) throw error;
      setMessage(text.authModal.confirmationResent);
    } catch (err) {
      setError(text.authFeedback.errors[authErrorKey(err)]);
    } finally {
      setResending(false);
    }
  }

  async function handleOAuth(provider: OAuthProvider) {
    setError(null);
    // Google and Apple sign-in leave the page: keep what the return needs.
    // Both come back through the auth callback in this tab (Apple posts to
    // Supabase first, which then redirects here with a code).
    const returnTo = authReturn.prepare("oauth");
    let error: unknown = null;
    try {
      ({ error } = await createClient().auth.signInWithOAuth({
        provider,
        options: {
          redirectTo: authCallbackUrl(window.location.origin, returnTo),
        },
      }));
    } catch (err) {
      error = err;
    }
    if (error) {
      // Still on this page: nothing was kept for a return.
      authReturn.abandon?.();
      setError(text.authFeedback.errors[authErrorKey(error)]);
    }
  }

  return (
    <div ref={rootRef} className="space-y-6 text-left">
      {/* Google, Apple and the tabs; the reset view only asks for the email */}
      {!isReset && (
        <>
          <div className="space-y-3">
            <Button
              type="button"
              variant="ghost"
              onClick={() => handleOAuth("google")}
              className="w-full gap-3 rounded-xl py-2.5"
            >
              <GoogleIcon />
              {text.authModal.continueWithGoogle}
            </Button>
            {/*
              Apple's button guidelines for a custom button: a white button on
              a dark background, with the logo and the title both black, one of
              Apple's titles ("Continue with Apple", translated as Apple does),
              and no smaller than the other sign-in buttons. Same height and
              corners as the Google button.
            */}
            {SHOW_APPLE && (
              <Button
                type="button"
                variant="ghost"
                onClick={() => handleOAuth("apple")}
                className="w-full gap-2 rounded-xl border-white bg-white py-2.5 text-black hover:bg-white/90"
              >
                <AppleIcon />
                {text.authModal.continueWithApple}
              </Button>
            )}
          </div>

          <div className="flex items-center gap-3">
            <div className="flex-1 border-t border-arcana-accent/10" />
            <span className="font-sans text-arcana-muted text-xs">{text.authModal.or}</span>
            <div className="flex-1 border-t border-arcana-accent/10" />
          </div>

          <div
            role="tablist"
            aria-label={text.authModal.tabsLabel}
            className="flex border border-arcana-accent/20 rounded-xl overflow-hidden"
          >
            {TABS.map((t) => (
              <button
                key={t}
                id={tabId(t)}
                type="button"
                role="tab"
                aria-selected={tab === t}
                aria-controls={tab === t ? panelId : undefined}
                tabIndex={tab === t ? 0 : -1}
                onClick={() => switchView(t)}
                onKeyDown={(e) => handleTabKeyDown(e, t)}
                className={`flex-1 py-2 font-sans text-xs uppercase tracking-widest transition-all ${
                  tab === t ? "bg-arcana-accent/10 text-arcana-accent" : "text-arcana-muted hover:text-arcana-mist"
                }`}
              >
                {t === "signup" ? text.authModal.signUpTab : text.authModal.signInTab}
              </button>
            ))}
          </div>
        </>
      )}

      {/* Form */}
      {/* The selected tab's panel; the reset view has no tabs, so no panel role. */}
      <form
        onSubmit={handleSubmit}
        className="space-y-3"
        {...(isReset ? {} : { id: panelId, role: "tabpanel", "aria-labelledby": tabId(tab) })}
      >
        <TextField
          type="email"
          label={text.authModal.email}
          hideLabel
          autoComplete="email"
          placeholder={text.authModal.email}
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
          inputClassName="rounded-xl"
        />
        {!isReset && (
          <TextField
            type="password"
            label={text.authModal.password}
            hideLabel
            autoComplete={tab === "signup" ? "new-password" : "current-password"}
            placeholder={text.authModal.password}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
            inputClassName="rounded-xl"
          />
        )}
        {tab === "signin" && !isReset && (
          <div className="text-right">
            <button
              type="button"
              onClick={() => switchView("reset")}
              className="font-sans text-arcana-muted text-xs underline underline-offset-2 hover:text-arcana-mist transition-colors"
            >
              {text.authModal.forgotPassword}
            </button>
          </div>
        )}

        {error && (
          <p role="alert" className="font-sans text-arcana-danger text-xs">
            {error}
          </p>
        )}
        {message && (
          <p role="status" className="font-sans text-arcana-accent text-xs">
            {message}
          </p>
        )}

        {unconfirmed && unconfirmed.email === email && !isReset && (
          <button
            type="button"
            onClick={handleResend}
            disabled={resending}
            className="font-sans text-arcana-muted text-xs underline underline-offset-2 hover:text-arcana-mist transition-colors disabled:opacity-60"
          >
            {resending ? "…" : text.authModal.resendConfirmation}
          </button>
        )}

        <Button type="submit" variant="primary" className="w-full" disabled={loading}>
          {loading ? "…" : authModalLabels(text, view).submit}
        </Button>
        {tab === "signup" && !isReset && (
          <p className="font-sans text-arcana-muted text-xs text-center">
            {text.privacy.signUpNote}{" "}
            <Link href="/privacy" onClick={onLeave} className="underline underline-offset-2 hover:text-arcana-mist">
              {text.privacy.signUpNoteLink}
            </Link>
            .
          </p>
        )}
      </form>

      {isReset && (
        <div className="text-center">
          <button
            type="button"
            onClick={() => switchView("signin")}
            className="font-sans text-arcana-muted text-xs underline underline-offset-2 hover:text-arcana-mist transition-colors"
          >
            {text.authModal.backToSignIn}
          </button>
        </div>
      )}
    </div>
  );
}

/**
 * With "Confirm email" on, a sign-up for an email that a confirmed account
 * already has gets a stand-in user with no identities instead of an error.
 */
function isStandIn(user: { identities?: unknown[] } | null): boolean {
  return Boolean(user && user.identities?.length === 0);
}

function GoogleIcon() {
  return (
    <svg aria-hidden width="16" height="16" viewBox="0 0 16 16" fill="none">
      <path
        d="M15.68 8.18c0-.57-.05-1.11-.14-1.64H8v3.1h4.31a3.68 3.68 0 0 1-1.6 2.42v2h2.59c1.52-1.4 2.4-3.46 2.4-5.88Z"
        fill="#4285F4"
      />
      <path
        d="M8 16c2.16 0 3.97-.72 5.3-1.94l-2.59-2a4.8 4.8 0 0 1-7.15-2.52H.94v2.07A8 8 0 0 0 8 16Z"
        fill="#34A853"
      />
      <path
        d="M3.56 9.54A4.82 4.82 0 0 1 3.3 8c0-.54.09-1.06.26-1.54V4.39H.94A8 8 0 0 0 0 8c0 1.29.31 2.51.94 3.61l2.62-2.07Z"
        fill="#FBBC05"
      />
      <path
        d="M8 3.18c1.22 0 2.3.42 3.16 1.24l2.37-2.37A8 8 0 0 0 .94 4.39L3.56 6.46A4.77 4.77 0 0 1 8 3.18Z"
        fill="#EA4335"
      />
    </svg>
  );
}

/**
 * The Apple logo, black on the white button. Its size follows the proportions
 * of Apple's "Continue with Apple" artwork for a 44px button.
 */
function AppleIcon() {
  return (
    <svg aria-hidden width="16" height="19" viewBox="0 0 24 24" fill="currentColor">
      <path d="M12.152 6.896c-.948 0-2.415-1.078-3.96-1.04-2.04.027-3.91 1.183-4.961 3.014-2.117 3.675-.546 9.103 1.519 12.09 1.013 1.454 2.208 3.09 3.792 3.039 1.52-.065 2.09-.987 3.935-.987 1.831 0 2.35.987 3.96.948 1.637-.026 2.676-1.48 3.676-2.948 1.156-1.688 1.636-3.325 1.662-3.415-.039-.013-3.182-1.221-3.22-4.857-.026-3.04 2.48-4.494 2.597-4.559-1.429-2.09-3.623-2.324-4.39-2.376-2-.156-3.675 1.09-4.61 1.09zM15.53 3.83c.843-1.012 1.4-2.427 1.245-3.83-1.207.052-2.662.805-3.532 1.818-.78.896-1.454 2.338-1.273 3.714 1.338.104 2.715-.688 3.559-1.701" />
    </svg>
  );
}
