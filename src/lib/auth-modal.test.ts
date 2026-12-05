import { describe, expect, it, vi } from "vitest";
import { createAuthModalController, type KeptForReturn } from "./auth-modal";

const USER = "user-a";
const OTHER_USER = "user-b";

/** A fake timer queue: `runScheduled` plays the close-animation delay. */
function setup() {
  const setOpen = vi.fn<(open: boolean) => void>();
  let queue: Array<{ cb: () => void; cancelled: boolean }> = [];
  const schedule = vi.fn((cb: () => void) => {
    const item = { cb, cancelled: false };
    queue.push(item);
    return () => {
      item.cancelled = true;
    };
  });
  const controller = createAuthModalController({ setOpen, schedule });
  const runScheduled = () => {
    const due = queue;
    queue = [];
    due.filter(({ cancelled }) => !cancelled).forEach(({ cb }) => cb());
  };
  return { controller, setOpen, schedule, runScheduled };
}

function kept(returnTo = "/reading?resume=abc") {
  return {
    returnTo,
    bindTo: vi.fn<(userId: string) => void>(),
    discard: vi.fn<() => void>(),
  } satisfies KeptForReturn;
}

describe("createAuthModalController", () => {
  it("closes the window after signing in from the header (no pending callback)", () => {
    const { controller, setOpen, schedule } = setup();

    controller.open();
    expect(setOpen).toHaveBeenLastCalledWith(true);

    controller.handleAuthStateChange(USER);
    expect(setOpen).toHaveBeenLastCalledWith(false);
    expect(schedule).not.toHaveBeenCalled();
  });

  it("closes the window and runs the pending save exactly once after signing in from Save to journal", () => {
    const { controller, setOpen, runScheduled } = setup();
    const save = vi.fn();

    controller.open(save);
    controller.handleAuthStateChange(USER);
    expect(setOpen).toHaveBeenLastCalledWith(false);

    // Later auth events (e.g. TOKEN_REFRESHED) must not run the save again.
    controller.handleAuthStateChange(USER);
    runScheduled();
    runScheduled();
    expect(save).toHaveBeenCalledTimes(1);
  });

  it("keeps the window open while there is no session", () => {
    const { controller, setOpen, schedule, runScheduled } = setup();
    const save = vi.fn();

    controller.open(save);
    controller.handleAuthStateChange(null);

    expect(setOpen).toHaveBeenLastCalledWith(true);
    expect(schedule).not.toHaveBeenCalled();

    // Signing in afterwards still runs the save.
    controller.handleAuthStateChange(USER);
    runScheduled();
    expect(save).toHaveBeenCalledTimes(1);
  });

  it("drops the pending save when the window is dismissed", () => {
    const { controller, schedule } = setup();

    controller.open(vi.fn());
    controller.close();
    controller.handleAuthStateChange(USER);

    expect(schedule).not.toHaveBeenCalled();
  });

  it("ignores auth events while the window is closed", () => {
    const { controller, setOpen } = setup();

    controller.handleAuthStateChange(USER);

    expect(setOpen).not.toHaveBeenCalled();
  });

  it("does not run a save from an earlier opening when reopened from the header", () => {
    const { controller, schedule } = setup();

    controller.open(vi.fn());
    controller.close();
    controller.open();
    controller.handleAuthStateChange(USER);

    expect(schedule).not.toHaveBeenCalled();
  });
});

describe("cancelling the save after sign-in (#45)", () => {
  it("does not run it when the reading is reset (or goes away) during the close animation", () => {
    const { controller, runScheduled } = setup();
    const save = vi.fn();

    const cancel = controller.open(save);
    controller.handleAuthStateChange(USER);
    cancel();
    runScheduled();

    expect(save).not.toHaveBeenCalled();
  });

  it("does not run it when cancelled before signing in", () => {
    const { controller, schedule, setOpen } = setup();
    const save = vi.fn();

    const cancel = controller.open(save);
    cancel();
    controller.handleAuthStateChange(USER);

    // The window still closes after the sign-in, it just has nothing to run.
    expect(setOpen).toHaveBeenLastCalledWith(false);
    expect(schedule).not.toHaveBeenCalled();
  });

  it("does not run it after signing out during the close animation", () => {
    const { controller, runScheduled } = setup();
    const save = vi.fn();

    controller.open(save);
    controller.handleAuthStateChange(USER);
    controller.handleAuthStateChange(null);
    runScheduled();

    expect(save).not.toHaveBeenCalled();
  });

  it("does not run it for a different user than the one who signed in for it", () => {
    const { controller, runScheduled } = setup();
    const save = vi.fn();

    controller.open(save);
    controller.handleAuthStateChange(USER);
    // Another account's session arrives before the callback (no sign-out event in between).
    controller.handleAuthStateChange(OTHER_USER);
    runScheduled();

    expect(save).not.toHaveBeenCalled();
  });

  it("does not run it once the provider is disposed (unmount)", () => {
    const { controller, runScheduled } = setup();
    const save = vi.fn();

    controller.open(save);
    controller.handleAuthStateChange(USER);
    controller.dispose();
    runScheduled();

    expect(save).not.toHaveBeenCalled();
  });

  it("a stale cancel from an earlier opening does not cancel a later save", () => {
    const { controller, runScheduled } = setup();
    const first = vi.fn();
    const second = vi.fn();

    const cancelFirst = controller.open(first);
    controller.close();
    controller.open(second);
    cancelFirst();
    controller.handleAuthStateChange(USER);
    runScheduled();

    expect(first).not.toHaveBeenCalled();
    expect(second).toHaveBeenCalledTimes(1);
  });
});

describe("keeping the action when sign-in leaves the page", () => {
  it("Google: keeps it right before the redirect and returns its path", () => {
    const { controller } = setup();
    const save = vi.fn();
    const keep = kept();
    const keepForReturn = vi.fn(() => keep);

    controller.open(save, { keepForReturn });

    expect(controller.prepareReturn("oauth")).toBe("/reading?resume=abc");
    expect(keepForReturn).toHaveBeenCalledWith("oauth");
    expect(save).not.toHaveBeenCalled();
  });

  it("Google: forgets what was kept when the redirect cannot start", () => {
    const { controller } = setup();
    const keep = kept();

    controller.open(vi.fn(), { keepForReturn: () => keep });
    controller.prepareReturn("oauth");
    controller.abandonReturn();

    expect(keep.discard).toHaveBeenCalledTimes(1);
  });

  it("returns no path when there is nothing to keep", () => {
    const { controller } = setup();

    controller.open();
    expect(controller.prepareReturn("oauth")).toBeNull();

    controller.open(vi.fn(), { keepForReturn: () => undefined });
    expect(controller.prepareReturn("email")).toBeNull();
  });

  it("still lets sign-in go ahead when keeping throws", () => {
    const { controller } = setup();

    controller.open(vi.fn(), {
      keepForReturn: () => {
        throw new Error("storage unavailable");
      },
    });

    expect(controller.prepareReturn("oauth")).toBeNull();
  });

  it("does not keep anything for an earlier opening", () => {
    const { controller } = setup();
    const keepForReturn = vi.fn();

    controller.open(vi.fn(), { keepForReturn });
    controller.close();
    controller.prepareReturn("oauth");
    controller.open();
    expect(controller.prepareReturn("oauth")).toBeNull();

    expect(keepForReturn).not.toHaveBeenCalled();
  });

  it("email sign-up awaiting confirmation: ties it to the new account and never saves in this tab too", () => {
    const { controller, schedule } = setup();
    const save = vi.fn();
    const keep = kept();

    controller.open(save, { keepForReturn: () => keep });
    expect(controller.prepareReturn("email")).toBe("/reading?resume=abc");
    controller.settleSignUp({ userId: USER, signedIn: false });

    expect(keep.bindTo).toHaveBeenCalledWith(USER);
    expect(keep.discard).not.toHaveBeenCalled();

    // The link signs the reader in elsewhere; this tab hears about it.
    controller.handleAuthStateChange(USER);
    expect(schedule).not.toHaveBeenCalled();
    expect(save).not.toHaveBeenCalled();
  });

  it("email sign-up signed in right away (no confirmation): saves here and forgets the kept copy", () => {
    const { controller, runScheduled } = setup();
    const save = vi.fn();
    const keep = kept();

    controller.open(save, { keepForReturn: () => keep });
    controller.prepareReturn("email");
    controller.settleSignUp({ userId: USER, signedIn: true });
    controller.handleAuthStateChange(USER);
    runScheduled();

    expect(keep.discard).toHaveBeenCalledTimes(1);
    expect(keep.bindTo).not.toHaveBeenCalled();
    expect(save).toHaveBeenCalledTimes(1);
  });

  it("email sign-up whose session event comes before its answer: forgets the kept copy too", () => {
    const { controller, runScheduled } = setup();
    const save = vi.fn();
    const keep = kept();

    controller.open(save, { keepForReturn: () => keep });
    controller.prepareReturn("email");
    controller.handleAuthStateChange(USER);
    controller.settleSignUp({ userId: USER, signedIn: true });
    runScheduled();

    expect(keep.discard).toHaveBeenCalledTimes(1);
    expect(save).toHaveBeenCalledTimes(1);
  });

  it("email sign-up that failed: forgets the kept copy, and the reader can still sign in here", () => {
    const { controller, runScheduled } = setup();
    const save = vi.fn();
    const keep = kept();

    controller.open(save, { keepForReturn: () => keep });
    controller.prepareReturn("email");
    controller.settleSignUp(null);
    expect(keep.discard).toHaveBeenCalledTimes(1);

    controller.handleAuthStateChange(USER);
    runScheduled();
    expect(save).toHaveBeenCalledTimes(1);
  });

  it("a kept copy that cannot be tied to an account is forgotten", () => {
    const { controller } = setup();
    const keep = kept();

    controller.open(vi.fn(), { keepForReturn: () => keep });
    controller.prepareReturn("email");
    controller.settleSignUp({ userId: null, signedIn: false });

    expect(keep.discard).toHaveBeenCalledTimes(1);
  });
});
