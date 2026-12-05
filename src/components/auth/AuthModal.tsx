"use client";

import { useState, useEffect } from "react";
import { createClient } from "@/lib/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { authCallbackUrl } from "@/lib/safe-redirect";
import { Button } from "@josefinaestevez/ui";

type Tab = "signin" | "signup";

export function AuthModal() {
  const { isAuthModalOpen, closeAuthModal, prepareOAuthRedirect } = useAuth();

  const [tab, setTab] = useState<Tab>("signup");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  // Reset state when modal opens
  useEffect(() => {
    if (isAuthModalOpen) {
      // Reset the form each time the modal opens. Flagged since eslint-plugin-react-hooks 7.1.
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setTab("signup");
      setEmail("");
      setPassword("");
      setError(null);
      setMessage(null);
    }
  }, [isAuthModalOpen]);

  if (!isAuthModalOpen) return null;

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setMessage(null);
    setLoading(true);

    try {
      const supabase = createClient();
      if (tab === "signup") {
        const { error } = await supabase.auth.signUp({ email, password });
        if (error) throw error;
        setMessage("Check your email for a confirmation link.");
      } else {
        const { error } = await supabase.auth.signInWithPassword({ email, password });
        if (error) throw error;
        // onAuthStateChange in AuthContext handles close + callback
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong");
    } finally {
      setLoading(false);
    }
  }

  async function handleGoogle() {
    setError(null);
    // Google sign-in leaves the page: keep what the pending action needs and
    // come back to this page afterwards.
    const { pathname, search, origin } = window.location;
    const returnTo = prepareOAuthRedirect() ?? `${pathname}${search}`;
    const { error } = await createClient().auth.signInWithOAuth({
      provider: "google",
      options: {
        redirectTo: authCallbackUrl(origin, returnTo),
      },
    });
    if (error) setError(error.message);
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-arcana-ink/80 backdrop-blur-sm"
      onClick={(e) => e.target === e.currentTarget && closeAuthModal()}
    >
      <div className="relative w-full max-w-sm bg-arcana-ink border border-arcana-accent/20 rounded-2xl p-8 space-y-6 shadow-2xl">

        {/* Header */}
        <div className="text-center space-y-1">
          <p className="font-serif text-arcana-accent/60 text-sm">✦</p>
          <h2 className="font-serif text-arcana-parchment text-2xl">
            {tab === "signup" ? "Save your reading" : "Welcome back"}
          </h2>
          <p className="font-sans text-arcana-mist/50 text-xs">
            {tab === "signup"
              ? "Create a free account to build your journal"
              : "Sign in to access your journal"}
          </p>
        </div>

        {/* Google */}
        <button
          onClick={handleGoogle}
          className="w-full flex items-center justify-center gap-3 border border-arcana-accent/20 rounded-xl py-2.5 font-sans text-sm text-arcana-mist/80 hover:border-arcana-accent/40 hover:text-arcana-parchment transition-all"
        >
          <GoogleIcon />
          Continue with Google
        </button>

        <div className="flex items-center gap-3">
          <div className="flex-1 border-t border-arcana-accent/10" />
          <span className="font-sans text-arcana-mist/30 text-xs">or</span>
          <div className="flex-1 border-t border-arcana-accent/10" />
        </div>

        {/* Tabs */}
        <div className="flex border border-arcana-accent/20 rounded-xl overflow-hidden">
          {(["signup", "signin"] as Tab[]).map((t) => (
            <button
              key={t}
              onClick={() => { setTab(t); setError(null); setMessage(null); }}
              className={`flex-1 py-2 font-sans text-xs uppercase tracking-widest transition-all ${
                tab === t
                  ? "bg-arcana-accent/10 text-arcana-accent"
                  : "text-arcana-mist/40 hover:text-arcana-mist/70"
              }`}
            >
              {t === "signup" ? "Sign Up" : "Sign In"}
            </button>
          ))}
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="space-y-3">
          <input
            type="email"
            placeholder="Email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
            className="w-full bg-white/5 border border-arcana-accent/20 rounded-xl px-4 py-2.5 font-sans text-sm text-arcana-parchment placeholder:text-arcana-mist/30 focus:outline-none focus:border-arcana-accent/50"
          />
          <input
            type="password"
            placeholder="Password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
            className="w-full bg-white/5 border border-arcana-accent/20 rounded-xl px-4 py-2.5 font-sans text-sm text-arcana-parchment placeholder:text-arcana-mist/30 focus:outline-none focus:border-arcana-accent/50"
          />

          {error && (
            <p className="font-sans text-red-400/80 text-xs">{error}</p>
          )}
          {message && (
            <p className="font-sans text-arcana-accent/80 text-xs">{message}</p>
          )}

          <Button
            type="submit"
            variant="primary"
            className="w-full"
            disabled={loading}
          >
            {loading ? "…" : tab === "signup" ? "Create account" : "Sign in"}
          </Button>
        </form>

        <button
          onClick={closeAuthModal}
          className="absolute top-4 right-4 font-sans text-arcana-mist/30 hover:text-arcana-mist/70 text-lg leading-none transition-colors"
        >
          ×
        </button>
      </div>
    </div>
  );
}

function GoogleIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
      <path d="M15.68 8.18c0-.57-.05-1.11-.14-1.64H8v3.1h4.31a3.68 3.68 0 0 1-1.6 2.42v2h2.59c1.52-1.4 2.4-3.46 2.4-5.88Z" fill="#4285F4"/>
      <path d="M8 16c2.16 0 3.97-.72 5.3-1.94l-2.59-2a4.8 4.8 0 0 1-7.15-2.52H.94v2.07A8 8 0 0 0 8 16Z" fill="#34A853"/>
      <path d="M3.56 9.54A4.82 4.82 0 0 1 3.3 8c0-.54.09-1.06.26-1.54V4.39H.94A8 8 0 0 0 0 8c0 1.29.31 2.51.94 3.61l2.62-2.07Z" fill="#FBBC05"/>
      <path d="M8 3.18c1.22 0 2.3.42 3.16 1.24l2.37-2.37A8 8 0 0 0 .94 4.39L3.56 6.46A4.77 4.77 0 0 1 8 3.18Z" fill="#EA4335"/>
    </svg>
  );
}
