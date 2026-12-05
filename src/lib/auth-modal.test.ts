import { describe, expect, it, vi } from "vitest";
import { createAuthModalController } from "./auth-modal";

function setup() {
  const setOpen = vi.fn<(open: boolean) => void>();
  const scheduled: Array<() => void> = [];
  const schedule = vi.fn((cb: () => void) => {
    scheduled.push(cb);
  });
  const controller = createAuthModalController({ setOpen, schedule });
  const runScheduled = () => scheduled.splice(0).forEach((cb) => cb());
  return { controller, setOpen, schedule, runScheduled };
}

describe("createAuthModalController", () => {
  it("closes the window after signing in from the header (no pending callback)", () => {
    const { controller, setOpen, schedule } = setup();

    controller.open();
    expect(setOpen).toHaveBeenLastCalledWith(true);

    controller.handleAuthStateChange(true);
    expect(setOpen).toHaveBeenLastCalledWith(false);
    expect(schedule).not.toHaveBeenCalled();
  });

  it("closes the window and runs the pending save exactly once after signing in from Save to journal", () => {
    const { controller, setOpen, runScheduled } = setup();
    const save = vi.fn();

    controller.open(save);
    controller.handleAuthStateChange(true);
    expect(setOpen).toHaveBeenLastCalledWith(false);

    // Later auth events (e.g. TOKEN_REFRESHED) must not run the save again.
    controller.handleAuthStateChange(true);
    runScheduled();
    expect(save).toHaveBeenCalledTimes(1);
  });

  it("keeps the window open while there is no session (e.g. sign-up awaiting email confirmation)", () => {
    const { controller, setOpen, schedule } = setup();
    const save = vi.fn();

    controller.open(save);
    controller.handleAuthStateChange(false);

    expect(setOpen).toHaveBeenLastCalledWith(true);
    expect(schedule).not.toHaveBeenCalled();

    // Signing in afterwards still runs the save.
    controller.handleAuthStateChange(true);
    expect(schedule).toHaveBeenCalledTimes(1);
  });

  it("drops the pending save when the window is dismissed", () => {
    const { controller, schedule } = setup();

    controller.open(vi.fn());
    controller.close();
    controller.handleAuthStateChange(true);

    expect(schedule).not.toHaveBeenCalled();
  });

  it("ignores auth events while the window is closed", () => {
    const { controller, setOpen } = setup();

    controller.handleAuthStateChange(true);

    expect(setOpen).not.toHaveBeenCalled();
  });

  it("runs beforeRedirect when leaving for an OAuth provider and returns its path", () => {
    const { controller } = setup();
    const save = vi.fn();
    const beforeRedirect = vi.fn(() => "/reading?resume=abc");

    controller.open(save, { beforeRedirect });

    expect(controller.prepareRedirect()).toBe("/reading?resume=abc");
    expect(beforeRedirect).toHaveBeenCalledTimes(1);
    expect(save).not.toHaveBeenCalled();
  });

  it("returns no path when there is nothing to keep", () => {
    const { controller } = setup();

    controller.open();
    expect(controller.prepareRedirect()).toBeNull();

    controller.open(vi.fn(), { beforeRedirect: () => undefined });
    expect(controller.prepareRedirect()).toBeNull();
  });

  it("still lets sign-in go ahead when beforeRedirect throws", () => {
    const { controller } = setup();

    controller.open(vi.fn(), {
      beforeRedirect: () => {
        throw new Error("storage unavailable");
      },
    });

    expect(controller.prepareRedirect()).toBeNull();
  });

  it("does not run beforeRedirect from an earlier opening", () => {
    const { controller } = setup();
    const beforeRedirect = vi.fn();

    controller.open(vi.fn(), { beforeRedirect });
    controller.close();
    controller.prepareRedirect();
    controller.open();
    expect(controller.prepareRedirect()).toBeNull();

    expect(beforeRedirect).not.toHaveBeenCalled();
  });

  it("does not run a save from an earlier opening when reopened from the header", () => {
    const { controller, schedule } = setup();

    controller.open(vi.fn());
    controller.close();
    controller.open();
    controller.handleAuthStateChange(true);

    expect(schedule).not.toHaveBeenCalled();
  });
});
