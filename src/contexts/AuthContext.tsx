"use client";

import {
  createContext,
  useContext,
  useEffect,
  useState,
  useCallback,
  useSyncExternalStore,
  type ReactNode,
} from "react";
import type { User } from "@supabase/supabase-js";
import { createClient } from "@/lib/supabase/client";
import { getSupabaseConfig } from "@/lib/supabase/config";
import {
  createAuthModalController,
  type AuthModalController,
  type AuthModalOpenOptions,
  type AuthModalView,
} from "@/lib/auth-modal";
import { forgetPendingReadings } from "@/lib/pending-reading";
import { confirmedUser, sessionState } from "@/lib/supabase/session-state";

interface AuthContextValue {
  user: User | null;
  isLoadingAuth: boolean;
  /**
   * Open the auth modal. Optional callback fires after successful sign-in
   * without leaving the page, unless cancelled with the returned function;
   * `keepForReturn` runs before sign-in continues outside the page, and
   * `view` picks what the window shows first (sign-up when there is an action
   * to finish, else sign-in).
   */
  openAuthModal: (onSuccess?: () => void, options?: AuthModalOpenOptions) => () => void;
  closeAuthModal: () => void;
  /** What the window shows when it opens (see AuthModalOpenOptions.view). */
  authModalView: AuthModalView;
  /** The window was opened to finish an action, which is saving a reading. */
  authModalSaves: boolean;
  /** The sign-in window's side of the controller (see lib/auth-modal). */
  authReturn: Pick<AuthModalController, "prepareReturn" | "settleSignUp" | "abandonReturn">;
  isAuthModalOpen: boolean;
  signOut: () => Promise<void>;
  /** The server no longer accepts the session: show the reader as signed out. */
  expireSession: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

const subscribeNever = () => () => {};
const hasSupabaseConfig = () => getSupabaseConfig() !== null;

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [isLoadingAuth, setIsLoadingAuth] = useState(true);
  // Whether the browser has the Supabase settings. The server and the first
  // browser render assume it does (loading), so they always match; without
  // them the browser then shows signed out, with nothing to wait for.
  const isConfigured = useSyncExternalStore(subscribeNever, hasSupabaseConfig, () => true);
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const [authModalView, setAuthModalView] = useState<AuthModalView>("signup");
  const [authModalSaves, setAuthModalSaves] = useState(false);
  const [modal] = useState(() =>
    createAuthModalController({
      setOpen: setIsAuthModalOpen,
      // Defer so the modal close animation runs first
      schedule: (callback) => {
        const timer = setTimeout(callback, 150);
        return () => clearTimeout(timer);
      },
    })
  );
  const [authReturn] = useState(() => ({
    prepareReturn: modal.prepareReturn,
    settleSignUp: modal.settleSignUp,
    abandonReturn: modal.abandonReturn,
  }));

  useEffect(() => {
    // Without the Supabase settings the site runs signed out: readings and the
    // tarot pages work, and signing in shows a generic error (#152).
    if (!hasSupabaseConfig()) {
      console.error(
        "Supabase is not configured: set NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY. Running signed out."
      );
      return () => modal.dispose();
    }
    const supabase = createClient();
    // An account whose email isn't confirmed is shown as signed out, as the
    // server treats it (#224).
    supabase.auth
      .getUser()
      .then(({ data, error }) => {
        // When Supabase Auth can't answer (offline, 5xx, 429), getUser()
        // resolves with no user: keep what onAuthStateChange reported.
        if (sessionState({ user: data.user, error }) !== "unknown") setUser(confirmedUser(data.user));
      })
      // Keep what onAuthStateChange reported; the page must not wait forever.
      .catch(() => {})
      .finally(() => setIsLoadingAuth(false));

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((event, session) => {
      const sessionUser = confirmedUser(session?.user);
      setUser(sessionUser);
      // A kept reading must never be saved for whoever signs in next.
      if (event === "SIGNED_OUT") forgetPendingReadings();
      modal.handleAuthStateChange(sessionUser?.id ?? null);
    });

    return () => {
      subscription.unsubscribe();
      modal.dispose();
    };
  }, [modal]);

  const openAuthModal = useCallback(
    (onSuccess?: () => void, options?: AuthModalOpenOptions) => {
      // With nothing to finish after it, the window is a plain sign-in.
      setAuthModalView(options?.view ?? (onSuccess ? "signup" : "signin"));
      setAuthModalSaves(Boolean(onSuccess));
      return modal.open(onSuccess, options);
    },
    [modal]
  );

  const closeAuthModal = useCallback(() => modal.close(), [modal]);

  const signOut = useCallback(async () => {
    forgetPendingReadings();
    if (!hasSupabaseConfig()) return;
    await createClient().auth.signOut();
  }, []);

  const expireSession = useCallback(async () => {
    if (!hasSupabaseConfig()) return;
    await createClient().auth.signOut({ scope: "local" });
  }, []);

  return (
    <AuthContext.Provider
      value={{
        user,
        isLoadingAuth: isConfigured && isLoadingAuth,
        openAuthModal,
        closeAuthModal,
        authModalView,
        authModalSaves,
        authReturn,
        isAuthModalOpen,
        signOut,
        expireSession,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used inside AuthProvider");
  return ctx;
}
