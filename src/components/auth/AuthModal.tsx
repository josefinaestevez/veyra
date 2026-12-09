"use client";

import { useId, useState, useEffect, useRef } from "react";
import { LocalizedLink as Link } from "@/components/ui/LocalizedLink";
import { createClient } from "@/lib/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { useLanguage } from "@/contexts/LanguageContext";
import { authCallbackUrl, RESET_PASSWORD_PATH } from "@/lib/safe-redirect";
import { localizedHref } from "@/lib/localized-href";
import { authErrorKey } from "@/lib/auth-errors";
import type { AuthModalView } from "@/lib/auth-modal";
import { authModalLabels } from "@/lib/translations";
import { Button, Dialog, TextField } from "@josefinaestevez/ui";

type Tab = Exclude<AuthModalView, "reset">;
const TABS: Tab[] = ["signup", "signin"];

/**
 * The sign-in window. It is mounted only while open, so the form starts fresh
 * each time it opens.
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
  const { t: text, language } = useLanguage();
  const dialogRef = useRef<HTMLDialogElement>(null);
  const focusEmailAfterSwitch = useRef(false);
  const tabIds = useId();
  const tabId = (t: Tab) => `${tabIds}-${t}`;
  const panelId = `${tabIds}-panel`;

  const [view, setView] = useState<AuthModalView>(authModalView);
  // The tabs' state; the reset view is reached from (and returns to) sign-in.
  const tab: Tab = view === "reset" ? "signin" : view;
  const isReset = view === "reset";
  const labels = authModalLabels(text, view, authModalSaves);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  // Switching to or from the reset view removes the control that had focus
  // ("Forgot password?" or "Back to sign in"): move it to the email field,
  // which is where the reader continues, instead of losing it to the page.
  useEffect(() => {
    if (!focusEmailAfterSwitch.current) return;
    focusEmailAfterSwitch.current = false;
    dialogRef.current?.querySelector<HTMLInputElement>('input[type="email"]')?.focus();
  }, [view]);

  function switchView(next: AuthModalView) {
    focusEmailAfterSwitch.current = next === "reset" || view === "reset";
    setView(next);
    setError(null);
    setMessage(null);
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
        // reader in and brings them back to this page, usually in a new tab:
        // keep what the pending action needs for that tab.
        const { pathname, search, origin } = window.location;
        const returnTo = authReturn.prepareReturn("email") ?? `${pathname}${search}`;
        let result: Awaited<ReturnType<typeof supabase.auth.signUp>> | null = null;
        try {
          result = await supabase.auth.signUp({
            email,
            password,
            options: { emailRedirectTo: authCallbackUrl(origin, returnTo) },
          });
        } finally {
          // Ties what was kept to the new account, or drops it if not needed.
          authReturn.settleSignUp(
            !result || result.error
              ? null
              : { userId: result.data.user?.id ?? null, signedIn: Boolean(result.data.session) }
          );
        }
        const { data, error } = result;
        if (error) throw error;
        // With a session the reader is signed in and onAuthStateChange closes
        // the window; without one the email still has to be confirmed.
        if (!data.session) setMessage(text.authModal.checkEmail);
      } else {
        const { error } = await supabase.auth.signInWithPassword({ email, password });
        if (error) throw error;
        // onAuthStateChange in AuthContext handles close + callback
      }
    } catch (err) {
      setError(text.authFeedback.errors[authErrorKey(err)]);
    } finally {
      setLoading(false);
    }
  }

  async function handleGoogle() {
    setError(null);
    // Google sign-in leaves the page: keep what the pending action needs and
    // come back to this page afterwards.
    const { pathname, search, origin } = window.location;
    const returnTo = authReturn.prepareReturn("oauth") ?? `${pathname}${search}`;
    let error: unknown = null;
    try {
      ({ error } = await createClient().auth.signInWithOAuth({
        provider: "google",
        options: {
          redirectTo: authCallbackUrl(origin, returnTo),
        },
      }));
    } catch (err) {
      error = err;
    }
    if (error) {
      // Still on this page: nothing was kept for a return.
      authReturn.abandonReturn();
      setError(text.authFeedback.errors[authErrorKey(error)]);
    }
  }

  return (
    <Dialog
      ref={dialogRef}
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
      <div className="space-y-6 text-left">
        {/* Google and the tabs; the reset view only asks for the email */}
        {!isReset && (
          <>
            <Button type="button" variant="ghost" onClick={handleGoogle} className="w-full gap-3 rounded-xl py-2.5">
              <GoogleIcon />
              {text.authModal.continueWithGoogle}
            </Button>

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

          <Button type="submit" variant="primary" className="w-full" disabled={loading}>
            {loading ? "…" : labels.submit}
          </Button>
          {tab === "signup" && !isReset && (
            <p className="font-sans text-arcana-muted text-xs text-center">
              {text.privacy.signUpNote}{" "}
              <Link
                href="/privacy"
                onClick={closeAuthModal}
                className="underline underline-offset-2 hover:text-arcana-mist"
              >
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
    </Dialog>
  );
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
