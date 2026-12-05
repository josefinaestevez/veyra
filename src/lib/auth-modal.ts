/**
 * State machine behind the sign-in window, kept free of React and Supabase so
 * it can be unit tested.
 *
 * The window must close after any successful sign-in, whether it was opened
 * from the header (no callback) or from an action such as "Save to journal"
 * (with a callback that should run once the user is signed in).
 *
 * A callback cannot survive a full-page redirect (Google sign-in), so the
 * caller can also pass `beforeRedirect` to persist what the callback needs;
 * the window runs it right before leaving the page.
 */
export interface AuthModalControllerOptions {
  setOpen: (open: boolean) => void;
  /** Runs the pending callback, e.g. deferred so the close animation plays first. */
  schedule: (callback: () => void) => void;
}

export interface AuthModalOpenOptions {
  /** Called right before the page is left for an OAuth provider. */
  beforeRedirect?: () => void;
}

export interface AuthModalController {
  open: (onSuccess?: () => void, options?: AuthModalOpenOptions) => void;
  close: () => void;
  /** Call right before redirecting to an OAuth provider. */
  prepareRedirect: () => void;
  /** Call from Supabase's onAuthStateChange with whether the session has a user. */
  handleAuthStateChange: (hasUser: boolean) => void;
}

export function createAuthModalController({
  setOpen,
  schedule,
}: AuthModalControllerOptions): AuthModalController {
  let isOpen = false;
  let pending: (() => void) | null = null;
  let beforeRedirect: (() => void) | null = null;

  function setOpenState(open: boolean) {
    isOpen = open;
    setOpen(open);
  }

  return {
    open(onSuccess, options) {
      pending = onSuccess ?? null;
      beforeRedirect = options?.beforeRedirect ?? null;
      setOpenState(true);
    },
    close() {
      pending = null;
      beforeRedirect = null;
      setOpenState(false);
    },
    prepareRedirect() {
      if (isOpen) beforeRedirect?.();
    },
    handleAuthStateChange(hasUser) {
      // Signed out, or sign-up still waiting for email confirmation: no session yet.
      if (!hasUser || !isOpen) return;
      const callback = pending;
      pending = null;
      beforeRedirect = null;
      setOpenState(false);
      if (callback) schedule(callback);
    },
  };
}
