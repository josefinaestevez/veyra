// @vitest-environment jsdom
import { act, cleanup, renderHook, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { AuthModalOpenOptions } from "@/lib/auth-modal";
import { spreadFromIds } from "@/lib/cards";
import { PENDING_READING_KEY, SAVED_READING_KEY, findPendingReading, storePendingReading } from "@/lib/pending-reading";
import type { ReadingResponse, ResumedSave } from "@/types";
import { useSaveReading } from "./useSaveReading";

const auth = vi.hoisted(() => ({
  user: null as { id: string } | null,
  isLoadingAuth: false,
  openAuthModal: vi.fn(),
  cancel: vi.fn(),
  expireSession: vi.fn(async () => {}),
}));
vi.mock("@/contexts/AuthContext", () => ({
  useAuth: () => ({
    user: auth.user,
    isLoadingAuth: auth.isLoadingAuth,
    openAuthModal: auth.openAuthModal,
    expireSession: auth.expireSession,
  }),
}));

vi.mock("@/contexts/LanguageContext", () => ({
  useLanguage: () => ({ t: { readingDisplay: { leaveWarning: "Leave?" } } }),
}));

const drawnCards = spreadFromIds(["the-fool", "the-magician", "the-high-priestess"])!;
const reading: ReadingResponse = {
  title: "Title",
  summary: "Summary",
  position_labels: ["a", "b", "c"],
  interpretations: [0, 1, 2].map((i) => ({ short: `s${i}`, long: `l${i}` })),
  reflection_questions: [],
  actions: [],
  closing: "Closing",
};
const saveBody = { cardIds: ["the-fool", "the-magician", "the-high-priestess"], intention: "Q?", reading };

let fetchMock: ReturnType<typeof vi.fn>;

function render(resume: ResumedSave | null = null) {
  return renderHook(
    (props: { resume: ResumedSave | null }) =>
      useSaveReading({ reading, drawnCards, intention: "Q?", resume: props.resume }),
    { initialProps: { resume } }
  );
}

/** A fetch that stays pending until `resolve` is called. */
function deferredFetch() {
  let resolve!: (res: Response) => void;
  fetchMock.mockReturnValueOnce(new Promise<Response>((r) => (resolve = r)));
  return (ok = true) => resolve(new Response(null, { status: ok ? 201 : 500 }));
}

/** Keeps a copy as AuthModal would before leaving the page, and returns it. */
function keepForReturn(via: "oauth" | "email") {
  const options = auth.openAuthModal.mock.calls.at(-1)![1] as AuthModalOpenOptions;
  return options.keepForReturn!(via)!;
}

beforeEach(() => {
  auth.user = null;
  auth.isLoadingAuth = false;
  auth.cancel = vi.fn();
  auth.expireSession.mockClear();
  auth.openAuthModal = vi.fn(() => auth.cancel);
  fetchMock = vi.fn(async () => new Response(null, { status: 201 }));
  vi.stubGlobal("fetch", fetchMock);
  window.history.replaceState(null, "", "/reading");
});

afterEach(() => {
  // Vitest runs without globals, so Testing Library doesn't unmount on its own:
  // a hook left mounted would keep its storage listeners for the next test.
  cleanup();
  document.body.replaceChildren();
  vi.unstubAllGlobals();
  sessionStorage.clear();
  localStorage.clear();
});

describe("useSaveReading, signed in", () => {
  beforeEach(() => {
    auth.user = { id: "u1" };
  });

  it("posts the reading and reports it saved", async () => {
    const { result } = render();
    expect(result.current.saveState).toBe("idle");

    act(() => result.current.save());

    expect(result.current.saveState).toBe("saving");
    await waitFor(() => expect(result.current.saveState).toBe("saved"));
    expect(fetchMock).toHaveBeenCalledTimes(1);
    const [url, init] = fetchMock.mock.calls[0];
    expect(url).toBe("/api/readings");
    expect(init.method).toBe("POST");
    expect(JSON.parse(init.body)).toEqual(saveBody);
    expect(auth.openAuthModal).not.toHaveBeenCalled();
  });

  it("asks to sign in again when the session is gone, then saves", async () => {
    fetchMock.mockResolvedValueOnce(new Response(null, { status: 401 }));
    const { result } = render();

    act(() => result.current.save());

    await waitFor(() => expect(auth.openAuthModal).toHaveBeenCalledTimes(1));
    expect(auth.expireSession).toHaveBeenCalled();
    expect(result.current.saveState).toBe("idle");
    const [onSignedIn, options] = auth.openAuthModal.mock.calls[0];
    expect(options.view).toBe("signin");
    await act(() => onSignedIn());
    expect(result.current.saveState).toBe("saved");
  });

  it("moves focus to the saved message, which replaces the button", async () => {
    const { result } = render();
    const message = document.createElement("p");
    message.tabIndex = -1;
    document.body.append(message);
    result.current.savedRef.current = message;

    act(() => result.current.save());

    await waitFor(() => expect(document.activeElement).toBe(message));
  });

  it("sends one request when Save is pressed again while saving", async () => {
    const respond = deferredFetch();
    const { result } = render();

    act(() => result.current.save());
    act(() => result.current.save());
    expect(fetchMock).toHaveBeenCalledTimes(1);

    await act(async () => respond());
    await waitFor(() => expect(result.current.saveState).toBe("saved"));
  });

  it("reports an error response, and can try again", async () => {
    fetchMock.mockResolvedValueOnce(new Response(null, { status: 500 }));
    const { result } = render();

    act(() => result.current.save());
    await waitFor(() => expect(result.current.saveState).toBe("error"));

    act(() => result.current.save());
    await waitFor(() => expect(result.current.saveState).toBe("saved"));
    expect(fetchMock).toHaveBeenCalledTimes(2);
  });

  it("reports the hourly save limit apart from other errors, and can try again", async () => {
    fetchMock.mockResolvedValueOnce(Response.json({ error: "save_limit" }, { status: 429 }));
    const { result } = render();

    act(() => result.current.save());
    await waitFor(() => expect(result.current.saveState).toBe("limited"));

    act(() => result.current.save());
    await waitFor(() => expect(result.current.saveState).toBe("saved"));
  });

  it("reports a full journal", async () => {
    fetchMock.mockResolvedValueOnce(Response.json({ error: "journal_full" }, { status: 409 }));
    const { result } = render();

    act(() => result.current.save());
    await waitFor(() => expect(result.current.saveState).toBe("full"));
  });

  it("reports a 429 that isn't the save limit as a plain error", async () => {
    fetchMock.mockResolvedValueOnce(new Response("Too Many Requests", { status: 429 }));
    const { result } = render();

    act(() => result.current.save());
    await waitFor(() => expect(result.current.saveState).toBe("error"));
  });

  it("reports a network failure as an error, and can try again", async () => {
    fetchMock.mockRejectedValueOnce(new TypeError("offline"));
    const { result } = render();

    act(() => result.current.save());
    await waitFor(() => expect(result.current.saveState).toBe("error"));

    act(() => result.current.save());
    await waitFor(() => expect(result.current.saveState).toBe("saved"));
    expect(fetchMock).toHaveBeenCalledTimes(2);
  });
});

describe("useSaveReading, signed out", () => {
  it("opens the sign-in window and saves once the reader signs in", async () => {
    const { result } = render();

    act(() => result.current.save());

    expect(fetchMock).not.toHaveBeenCalled();
    expect(auth.openAuthModal).toHaveBeenCalledTimes(1);
    const onSignedIn = auth.openAuthModal.mock.calls[0][0] as () => Promise<void>;
    await act(async () => onSignedIn());
    expect(result.current.saveState).toBe("saved");
    expect(JSON.parse(fetchMock.mock.calls[0][1].body)).toEqual(saveBody);
  });

  it("replaces an earlier pending sign-in instead of stacking them", () => {
    const { result } = render();

    act(() => result.current.save());
    act(() => result.current.save());

    expect(auth.cancel).toHaveBeenCalledTimes(1);
    expect(auth.openAuthModal).toHaveBeenCalledTimes(2);
  });

  it("Google: keeps the reading in this tab for whoever signs in, and returns through ?resume=", () => {
    const { result } = render();
    act(() => result.current.save());

    const kept = keepForReturn("oauth");

    const nonce = new URL(kept.returnTo, "https://veyra.test").searchParams.get("resume");
    expect(kept.returnTo).toMatch(/^\/reading\?resume=/);
    expect(findPendingReading(sessionStorage, Date.now(), nonce)).toMatchObject({
      userId: null,
      canAutoSave: true,
      pending: { intention: "Q?", reading },
    });
    expect(localStorage.getItem(PENDING_READING_KEY)).toBeNull();

    kept.discard!();
    expect(sessionStorage.getItem(PENDING_READING_KEY)).toBeNull();
  });

  it("email: keeps the reading in localStorage for the new account only", () => {
    const { result } = render();
    act(() => result.current.save());

    const kept = keepForReturn("email");
    const nonce = new URL(kept.returnTo, "https://veyra.test").searchParams.get("resume");

    // Unbound until the sign-up says which account it is.
    expect(findPendingReading(localStorage, Date.now(), nonce)?.canAutoSave).toBe(false);
    kept.bindTo!("new-user");
    expect(findPendingReading(localStorage, Date.now(), nonce)).toMatchObject({
      userId: "new-user",
      canAutoSave: true,
    });
  });

  it("abandon cancels the pending sign-in and forgets the kept copy", () => {
    const { result } = render();
    act(() => result.current.save());
    keepForReturn("oauth");

    act(() => result.current.abandon());

    expect(auth.cancel).toHaveBeenCalledTimes(1);
    expect(sessionStorage.getItem(PENDING_READING_KEY)).toBeNull();
  });

  it("cancels the pending sign-in when the page goes away", () => {
    const { result, unmount } = render();
    act(() => result.current.save());

    unmount();

    expect(auth.cancel).toHaveBeenCalledTimes(1);
  });
});

describe("useSaveReading, back from a sign-in that left the page", () => {
  const resume: ResumedSave = { nonce: "n1", userId: null, autoSave: true };

  beforeEach(() => {
    storePendingReading(sessionStorage, saveBody, { now: Date.now(), nonce: "n1", ttlMs: 60_000, anyUser: true });
    window.history.replaceState(null, "", "/reading?resume=n1#top");
  });

  it("waits for auth, then saves once and cleans up", async () => {
    auth.isLoadingAuth = true;
    const { result, rerender } = render(resume);
    expect(fetchMock).not.toHaveBeenCalled();

    auth.isLoadingAuth = false;
    auth.user = { id: "u1" };
    rerender({ resume });

    await waitFor(() => expect(result.current.saveState).toBe("saved"));
    rerender({ resume });
    expect(fetchMock).toHaveBeenCalledTimes(1);
    // The kept copy is gone, other tabs are told, and ?resume= leaves the URL.
    expect(sessionStorage.getItem(PENDING_READING_KEY)).toBeNull();
    expect(localStorage.getItem(SAVED_READING_KEY)).toBe("n1");
    expect(`${window.location.pathname}${window.location.search}${window.location.hash}`).toBe("/reading#top");
  });

  it("doesn't move focus after an automatic save the reader didn't press", async () => {
    auth.user = { id: "u1" };
    const message = document.createElement("p");
    message.tabIndex = -1;
    document.body.append(message);

    const { result } = renderHook(() => {
      const hook = useSaveReading({ reading, drawnCards, intention: "Q?", resume });
      hook.savedRef.current = message;
      return hook;
    });

    await waitFor(() => expect(result.current.saveState).toBe("saved"));
    expect(document.activeElement).not.toBe(message);
  });

  it("marks the save attempted before the request, so a reload doesn't save it again", () => {
    auth.user = { id: "u1" };
    let attemptedAtRequest: boolean | undefined;
    fetchMock.mockImplementationOnce(() => {
      attemptedAtRequest = findPendingReading(sessionStorage, Date.now(), "n1")?.canAutoSave === false;
      return new Promise<Response>(() => {});
    });

    render(resume);

    expect(fetchMock).toHaveBeenCalledTimes(1);
    expect(attemptedAtRequest).toBe(true);
  });

  it("keeps the copy when the save fails, so a reload still shows the reading", async () => {
    auth.user = { id: "u1" };
    fetchMock.mockResolvedValueOnce(new Response(null, { status: 500 }));

    const { result } = render(resume);

    await waitFor(() => expect(result.current.saveState).toBe("error"));
    expect(findPendingReading(sessionStorage, Date.now(), "n1")).not.toBeNull();
  });

  it("doesn't save for another account than the one it was kept for", () => {
    auth.user = { id: "someone-else" };

    const { result } = render({ ...resume, userId: "new-user" });

    expect(fetchMock).not.toHaveBeenCalled();
    expect(result.current.saveState).toBe("idle");
  });

  it("doesn't save when nobody is signed in", () => {
    const { result } = render(resume);

    expect(fetchMock).not.toHaveBeenCalled();
    expect(result.current.saveState).toBe("idle");
  });
});

describe("useSaveReading, saved in another tab", () => {
  const resume: ResumedSave = { nonce: "n1", userId: "new-user", autoSave: false };

  it("shows saved when another tab saves a kept copy of this reading", () => {
    const { result } = render(resume);

    act(() => {
      window.dispatchEvent(new StorageEvent("storage", { key: SAVED_READING_KEY, newValue: "n1" }));
    });

    expect(result.current.saveState).toBe("saved");
  });

  it("ignores another reading's save", () => {
    const { result } = render(resume);

    act(() => {
      window.dispatchEvent(new StorageEvent("storage", { key: SAVED_READING_KEY, newValue: "other" }));
    });

    expect(result.current.saveState).toBe("idle");
  });

  it("catches up when the tab becomes visible again", () => {
    const { result } = render(resume);
    localStorage.setItem(SAVED_READING_KEY, "n1");

    act(() => {
      document.dispatchEvent(new Event("visibilitychange"));
    });

    expect(result.current.saveState).toBe("saved");
  });

  it("cancels a sign-in this tab had opened for it", () => {
    const { result } = render(resume);
    act(() => result.current.save());

    act(() => {
      window.dispatchEvent(new StorageEvent("storage", { key: SAVED_READING_KEY, newValue: "n1" }));
    });

    expect(auth.cancel).toHaveBeenCalledTimes(1);
  });
});
