/**
 * State machine behind the sign-in window, kept free of React and Supabase so
 * it can be unit tested.
 *
 * The window must close after any successful sign-in, whether it was opened
 * from the header (no callback) or from an action such as "Save to journal"
 * (with a callback that should run once the user is signed in).
 */
export interface AuthModalControllerOptions {
  setOpen: (open: boolean) => void;
  /** Runs the pending callback, e.g. deferred so the close animation plays first. */
  schedule: (callback: () => void) => void;
}

export interface AuthModalController {
  open: (onSuccess?: () => void) => void;
  close: () => void;
  /** Call from Supabase's onAuthStateChange with whether the session has a user. */
  handleAuthStateChange: (hasUser: boolean) => void;
}

export function createAuthModalController({
  setOpen,
  schedule,
}: AuthModalControllerOptions): AuthModalController {
  let isOpen = false;
  let pending: (() => void) | null = null;

  function setOpenState(open: boolean) {
    isOpen = open;
    setOpen(open);
  }

  return {
    open(onSuccess) {
      pending = onSuccess ?? null;
      setOpenState(true);
    },
    close() {
      pending = null;
      setOpenState(false);
    },
    handleAuthStateChange(hasUser) {
      // Signed out, or sign-up still waiting for email confirmation: no session yet.
      if (!hasUser || !isOpen) return;
      const callback = pending;
      pending = null;
      setOpenState(false);
      if (callback) schedule(callback);
    },
  };
}
