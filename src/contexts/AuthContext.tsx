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
import { createAuthModalController, type AuthModalOpenOptions } from "@/lib/auth-modal";

interface AuthContextValue {
  user: User | null;
  isLoadingAuth: boolean;
  /**
   * Open the auth modal. Optional callback fires after successful sign-in
   * without leaving the page; `beforeRedirect` runs before an OAuth redirect.
   */
  openAuthModal: (onSuccess?: () => void, options?: AuthModalOpenOptions) => void;
  closeAuthModal: () => void;
  /** Call right before leaving the page for an OAuth provider; returns the path to come back to, if set. */
  prepareOAuthRedirect: () => string | null;
  isAuthModalOpen: boolean;
  signOut: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [isLoadingAuth, setIsLoadingAuth] = useState(true);
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const [modal] = useState(() =>
    createAuthModalController({
      setOpen: setIsAuthModalOpen,
      // Defer so the modal close animation runs first
      schedule: (callback) => setTimeout(callback, 150),
    })
  );

  useEffect(() => {
    const supabase = createClient();
    supabase.auth.getUser().then(({ data }) => {
      setUser(data.user ?? null);
      setIsLoadingAuth(false);
    });

    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      (_event, session) => {
        setUser(session?.user ?? null);
        modal.handleAuthStateChange(Boolean(session?.user));
      }
    );

    return () => subscription.unsubscribe();
  }, [modal]);

  const openAuthModal = useCallback(
    (onSuccess?: () => void, options?: AuthModalOpenOptions) => modal.open(onSuccess, options),
    [modal]
  );

  const closeAuthModal = useCallback(() => modal.close(), [modal]);

  const prepareOAuthRedirect = useCallback(() => modal.prepareRedirect(), [modal]);

  const signOut = useCallback(async () => {
    await createClient().auth.signOut();
  }, []);

  return (
    <AuthContext.Provider
      value={{
        user,
        isLoadingAuth,
        openAuthModal,
        closeAuthModal,
        prepareOAuthRedirect,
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
