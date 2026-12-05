"use client";

import { useState, useEffect, useId, useRef } from "react";
import { createClient } from "@/lib/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { useLanguage } from "@/contexts/LanguageContext";
import { authCallbackUrl } from "@/lib/safe-redirect";
import { authErrorKey } from "@/lib/auth-errors";
import { Button, TextField } from "@josefinaestevez/ui";

type Tab = "signin" | "signup";

const FOCUSABLE =
  'button:not([disabled]), input:not([disabled]), a[href], [tabindex]:not([tabindex="-1"])';

/**
 * The sign-in window. It is mounted only while open, so the form starts fresh
 * each time it opens.
 */
export function AuthModal() {
  const { isAuthModalOpen } = useAuth();
  return isAuthModalOpen ? <AuthDialog /> : null;
}

/**
 * A native modal <dialog>: showModal() gives it the dialog role, makes the
 * rest of the page inert and moves focus inside. On top of that it keeps Tab
 * inside the window, closes on Escape, and returns focus to the element that
 * opened it.
 */
function AuthDialog() {
  const { closeAuthModal, authReturn } = useAuth();
  const { t: text } = useLanguage();
  const titleId = useId();
  const descriptionId = useId();
  const dialogRef = useRef<HTMLDialogElement>(null);
  const openerRef = useRef<HTMLElement | null>(null);
  const pressedBackdrop = useRef(false);

  const [tab, setTab] = useState<Tab>("signup");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    // The guards keep this safe when Strict Mode runs the effect twice.
    if (!openerRef.current && document.activeElement instanceof HTMLElement) {
      openerRef.current = document.activeElement;
    }
    if (!dialog.open) dialog.showModal();
    return () => {
      // Runs on a real unmount (dialog removed from the page) and on Strict
      // Mode's simulated one (dialog still there). Only the first moves focus.
      queueMicrotask(() => {
        const opener = openerRef.current;
        if (!dialog.isConnected && opener?.isConnected) opener.focus();
      });
    };
  }, []);

  function handleKeyDown(e: React.KeyboardEvent<HTMLDialogElement>) {
    if (e.key !== "Tab") return;
    const focusable = Array.from(e.currentTarget.querySelectorAll<HTMLElement>(FOCUSABLE));
    if (focusable.length === 0) return;
    const first = focusable[0];
    const last = focusable[focusable.length - 1];
    const active = document.activeElement;
    // Focus on the panel, the dialog or a control that was just disabled.
    if (!focusable.includes(active as HTMLElement)) {
      e.preventDefault();
      (e.shiftKey ? last : first).focus();
    } else if (e.shiftKey && active === first) {
      e.preventDefault();
      last.focus();
    } else if (!e.shiftKey && active === last) {
      e.preventDefault();
      first.focus();
    }
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setMessage(null);
    setLoading(true);

    try {
      const supabase = createClient();
      if (tab === "signup") {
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
              : { userId: result.data.user?.id ?? null, signedIn: Boolean(result.data.session) },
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
    <dialog
      ref={dialogRef}
      aria-labelledby={titleId}
      aria-describedby={descriptionId}
      // Escape: close through the app state right away instead of letting the
      // browser close the dialog first, so the two never disagree (a quick
      // reopen would otherwise be lost to the later "close" event).
      onCancel={(e) => {
        e.preventDefault();
        closeAuthModal();
      }}
      // Fallback for when the browser closes it without a cancel event.
      onClose={closeAuthModal}
      onKeyDown={handleKeyDown}
      // The panel fills the dialog, so a press on the dialog itself is on the
      // backdrop. Both ends must be there, so dragging a text selection out of
      // a field does not close the window.
      onPointerDown={(e) => { pressedBackdrop.current = e.target === e.currentTarget; }}
      onClick={(e) => {
        if (pressedBackdrop.current && e.target === e.currentTarget) closeAuthModal();
      }}
      className="m-auto w-[calc(100%-2rem)] max-w-sm overflow-visible border-0 bg-transparent p-0 text-inherit backdrop:bg-arcana-ink/80 backdrop:backdrop-blur-sm"
    >
      {/* tabIndex -1 keeps focus in the dialog (and the Tab trap working) after
          a click on plain text. The panel, not the dialog, scrolls on short
          screens, so its scrollbar never counts as a backdrop click. */}
      <div
        tabIndex={-1}
        className="relative w-full max-h-[calc(100dvh-2rem)] overflow-y-auto bg-arcana-ink border border-arcana-accent/20 rounded-2xl p-8 space-y-6 shadow-2xl outline-none"
      >

        {/* Header */}
        <div className="text-center space-y-1">
          <p aria-hidden className="font-serif text-arcana-accent/60 text-sm">✦</p>
          <h2 id={titleId} className="font-serif text-arcana-parchment text-2xl">
            {tab === "signup" ? text.authModal.signUpTitle : text.authModal.signInTitle}
          </h2>
          <p id={descriptionId} className="font-sans text-arcana-muted text-xs">
            {tab === "signup"
              ? text.authModal.signUpSubtitle
              : text.authModal.signInSubtitle}
          </p>
        </div>

        {/* Google */}
        <button
          type="button"
          onClick={handleGoogle}
          className="w-full flex items-center justify-center gap-3 border border-arcana-accent/20 rounded-xl py-2.5 font-sans text-sm text-arcana-mist hover:border-arcana-accent/40 hover:text-arcana-parchment transition-all"
        >
          <GoogleIcon />
          {text.authModal.continueWithGoogle}
        </button>

        <div className="flex items-center gap-3">
          <div className="flex-1 border-t border-arcana-accent/10" />
          <span className="font-sans text-arcana-muted text-xs">{text.authModal.or}</span>
          <div className="flex-1 border-t border-arcana-accent/10" />
        </div>

        {/* Tabs */}
        <div className="flex border border-arcana-accent/20 rounded-xl overflow-hidden">
          {(["signup", "signin"] as Tab[]).map((t) => (
            <button
              key={t}
              type="button"
              aria-pressed={tab === t}
              onClick={() => { setTab(t); setError(null); setMessage(null); }}
              className={`flex-1 py-2 font-sans text-xs uppercase tracking-widest transition-all ${
                tab === t
                  ? "bg-arcana-accent/10 text-arcana-accent"
                  : "text-arcana-muted hover:text-arcana-mist"
              }`}
            >
              {t === "signup" ? text.authModal.signUpTab : text.authModal.signInTab}
            </button>
          ))}
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="space-y-3">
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

          {error && (
            <p role="alert" className="font-sans text-arcana-danger text-xs">{error}</p>
          )}
          {message && (
            <p role="status" className="font-sans text-arcana-accent text-xs">{message}</p>
          )}

          <Button
            type="submit"
            variant="primary"
            className="w-full"
            disabled={loading}
          >
            {loading ? "…" : tab === "signup" ? text.authModal.createAccount : text.authModal.signIn}
          </Button>
        </form>

        <button
          type="button"
          onClick={closeAuthModal}
          aria-label={text.authModal.close}
          className="absolute top-4 right-4 font-sans text-arcana-muted hover:text-arcana-mist text-lg leading-none transition-colors"
        >
          <span aria-hidden>×</span>
        </button>
      </div>
    </dialog>
  );
}

function GoogleIcon() {
  return (
    <svg aria-hidden width="16" height="16" viewBox="0 0 16 16" fill="none">
      <path d="M15.68 8.18c0-.57-.05-1.11-.14-1.64H8v3.1h4.31a3.68 3.68 0 0 1-1.6 2.42v2h2.59c1.52-1.4 2.4-3.46 2.4-5.88Z" fill="#4285F4"/>
      <path d="M8 16c2.16 0 3.97-.72 5.3-1.94l-2.59-2a4.8 4.8 0 0 1-7.15-2.52H.94v2.07A8 8 0 0 0 8 16Z" fill="#34A853"/>
      <path d="M3.56 9.54A4.82 4.82 0 0 1 3.3 8c0-.54.09-1.06.26-1.54V4.39H.94A8 8 0 0 0 0 8c0 1.29.31 2.51.94 3.61l2.62-2.07Z" fill="#FBBC05"/>
      <path d="M8 3.18c1.22 0 2.3.42 3.16 1.24l2.37-2.37A8 8 0 0 0 .94 4.39L3.56 6.46A4.77 4.77 0 0 1 8 3.18Z" fill="#EA4335"/>
    </svg>
  );
}
