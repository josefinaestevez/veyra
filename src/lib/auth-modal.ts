/**
 * State machine behind the sign-in window, kept free of React and Supabase so
 * it can be unit tested.
 *
 * The window must close after any successful sign-in, whether it was opened
 * from the header (no callback) or from an action such as "Save to journal"
 * (with a callback that should run once the user is signed in). The callback
 * runs a moment later (after the close animation), and only if the same user
 * is still signed in and the caller has not cancelled it: `open` returns a
 * cancel function for the caller to run when it goes away (e.g. the reading is
 * reset), and signing out cancels it too.
 *
 * A callback cannot survive leaving the page: Google and Apple sign-in redirect away,
 * and an email sign-up finishes wherever the confirmation link is opened. The
 * caller can pass `keepForReturn` to store what the callback needs; the window
 * calls it right before either, and it returns the path to come back to (e.g.
 * carrying a one-time code for what it stored).
 */
export type AuthReturnVia = "oauth" | "email";

export interface KeptForReturn {
  /** The path to come back to after sign-in. */
  returnTo: string;
  /** Email sign-up awaiting confirmation: only this account may finish the action. */
  bindTo?: (userId: string) => void;
  /** Not needed after all (sign-in failed, or finished on this page): forget it. */
  discard?: () => void;
}

export interface AuthModalControllerOptions {
  setOpen: (open: boolean) => void;
  /** Runs the pending callback later (e.g. after the close animation); returns a function that cancels it. */
  schedule: (callback: () => void) => () => void;
}

/** What the sign-in window shows: its two tabs, or the password reset view. */
export type AuthModalView = "signup" | "signin" | "reset";

export interface AuthModalOpenOptions {
  /** Called right before sign-in continues outside this page. */
  keepForReturn?: (via: AuthReturnVia) => KeptForReturn | void;
  /** What the window shows first (see AuthContext for the default). Only the window reads it. */
  view?: AuthModalView;
}

export interface AuthModalController {
  /** Opens the window; returns a function that cancels `onSuccess` if it has not run yet. */
  open: (onSuccess?: () => void, options?: AuthModalOpenOptions) => () => void;
  close: () => void;
  /** Call right before sign-in continues outside this page; returns the path to come back to, if set. */
  prepareReturn: (via: AuthReturnVia) => string | null;
  /**
   * Call once an email sign-up has answered: with the new account's id and
   * whether it is signed in already, or null if it failed.
   */
  settleSignUp: (result: { userId: string | null; signedIn: boolean } | null) => void;
  /** Call when an OAuth redirect could not start: what was kept for it is not needed. */
  abandonReturn: () => void;
  /** Call from Supabase's onAuthStateChange with the session's user id, or null. */
  handleAuthStateChange: (userId: string | null) => void;
  /** Cancels anything scheduled (the provider is going away). */
  dispose: () => void;
}

interface Request {
  onSuccess: (() => void) | null;
  keepForReturn: AuthModalOpenOptions["keepForReturn"] | null;
}

export function createAuthModalController({ setOpen, schedule }: AuthModalControllerOptions): AuthModalController {
  let isOpen = false;
  let request: Request | null = null;
  let kept: KeptForReturn | null = null;
  let scheduled: { request: Request; cancel: () => void } | null = null;
  let currentUserId: string | null = null;

  function setOpenState(open: boolean) {
    isOpen = open;
    setOpen(open);
  }

  function cancelScheduled() {
    scheduled?.cancel();
    scheduled = null;
  }

  // Keeping state is best effort: a failing hook must never block sign-in.
  function safely<T>(fn: () => T): T | undefined {
    try {
      return fn();
    } catch {
      return undefined;
    }
  }

  function discardKept() {
    const k = kept;
    kept = null;
    if (k?.discard) safely(k.discard);
  }

  return {
    open(onSuccess, options) {
      const opened: Request = { onSuccess: onSuccess ?? null, keepForReturn: options?.keepForReturn ?? null };
      request = opened;
      kept = null;
      setOpenState(true);
      return () => {
        if (request === opened) request = { onSuccess: null, keepForReturn: null };
        if (scheduled?.request === opened) cancelScheduled();
      };
    },
    close() {
      request = null;
      kept = null;
      setOpenState(false);
    },
    prepareReturn(via) {
      const keep = request?.keepForReturn;
      if (!isOpen || !keep) return null;
      kept = safely(() => keep(via)) || null;
      return kept?.returnTo || null;
    },
    settleSignUp(result) {
      if (!result || result.signedIn || !result.userId) {
        // Failed, or signed in here, where the in-memory callback finishes it.
        discardKept();
        return;
      }
      const { userId } = result;
      const k = kept;
      kept = null;
      if (k?.bindTo) safely(() => k.bindTo!(userId));
      // The confirmation link finishes it, wherever it is opened. Never here
      // too: this tab may hear about that sign-in and must not save twice.
      if (request) request = { onSuccess: null, keepForReturn: null };
    },
    abandonReturn() {
      discardKept();
    },
    handleAuthStateChange(userId) {
      currentUserId = userId;
      // Signed out (or another user): a callback waiting to run is not theirs.
      if (scheduled && !userId) cancelScheduled();
      // Sign-up still waiting for email confirmation: no session yet.
      if (!userId || !isOpen) return;
      const done = request;
      request = null;
      // Signed in on this page: the in-memory callback finishes the action.
      discardKept();
      setOpenState(false);
      const callback = done?.onSuccess;
      if (!done || !callback) return;
      cancelScheduled();
      const entry = { request: done, cancel: () => {} };
      scheduled = entry;
      entry.cancel = schedule(() => {
        if (scheduled !== entry) return;
        scheduled = null;
        if (currentUserId === userId) callback();
      });
    },
    dispose() {
      cancelScheduled();
    },
  };
}
