"use client";

import {
  createContext,
  useContext,
  useEffect,
  useState,
  useCallback,
  type ReactNode,
} from "react";
import type { User } from "@supabase/supabase-js";
import { createClient } from "@/lib/supabase/client";
import {
  createAuthModalController,
  type AuthModalController,
  type AuthModalOpenOptions,
  type AuthModalView,
} from "@/lib/auth-modal";
import { forgetPendingReadings } from "@/lib/pending-reading";

interface AuthContextValue {
  user: User | null;
  isLoadingAuth: boolean;
  /**
   * Open the auth modal. Optional callback fires after successful sign-in
   * without leaving the page, unless cancelled with the returned function;
   * `keepForReturn` runs before sign-in continues outside the page, and
   * `view` picks what the window shows first.
   */
  openAuthModal: (onSuccess?: () => void, options?: AuthModalOpenOptions) => () => void;
  closeAuthModal: () => void;
  /** What the window shows when it opens (see AuthModalOpenOptions.view). */
  authModalView: AuthModalView;
  /** The sign-in window's side of the controller (see lib/auth-modal). */
  authReturn: Pick<AuthModalController, "prepareReturn" | "settleSignUp" | "abandonReturn">;
  isAuthModalOpen: boolean;
  signOut: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [isLoadingAuth, setIsLoadingAuth] = useState(true);
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const [authModalView, setAuthModalView] = useState<AuthModalView>("signup");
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
    const supabase = createClient();
    supabase.auth
      .getUser()
      .then(({ data }) => setUser(data.user ?? null))
      // Keep what onAuthStateChange reported; the page must not wait forever.
      .catch(() => {})
      .finally(() => setIsLoadingAuth(false));

    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      (event, session) => {
        setUser(session?.user ?? null);
        // A kept reading must never be saved for whoever signs in next.
        if (event === "SIGNED_OUT") forgetPendingReadings();
        modal.handleAuthStateChange(session?.user?.id ?? null);
      }
    );

    return () => {
      subscription.unsubscribe();
      modal.dispose();
    };
  }, [modal]);

  const openAuthModal = useCallback(
    (onSuccess?: () => void, options?: AuthModalOpenOptions) => {
      setAuthModalView(options?.view ?? "signup");
      return modal.open(onSuccess, options);
    },
    [modal]
  );

  const closeAuthModal = useCallback(() => modal.close(), [modal]);

  const signOut = useCallback(async () => {
    forgetPendingReadings();
    await createClient().auth.signOut();
  }, []);

  return (
    <AuthContext.Provider
      value={{
        user,
        isLoadingAuth,
        openAuthModal,
        closeAuthModal,
        authModalView,
        authReturn,
        isAuthModalOpen,
        signOut,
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
