// @vitest-environment jsdom
import { act, cleanup, renderHook, waitFor } from "@testing-library/react";
import { createElement, type ReactNode } from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { LessonProgressProvider, useLessonProgress } from "./LessonProgressProvider";

const auth = vi.hoisted(() => ({
  user: null as { id: string } | null,
  expireSession: vi.fn(async () => {}),
}));
vi.mock("@/contexts/AuthContext", () => ({
  useAuth: () => ({ user: auth.user, expireSession: auth.expireSession }),
}));

let fetchMock: ReturnType<typeof vi.fn>;

const json = (body: unknown, status = 200) => new Response(JSON.stringify(body), { status });

function wrapper({ children }: { children: ReactNode }) {
  return createElement(LessonProgressProvider, null, children);
}

function render() {
  return renderHook(() => useLessonProgress(), { wrapper });
}

/** A fetch that stays pending until `settle` is called with the response. */
function deferred() {
  let settle!: (response: Response) => void;
  fetchMock.mockReturnValueOnce(new Promise<Response>((resolve) => (settle = resolve)));
  return (response: Response) => settle(response);
}

beforeEach(() => {
  auth.user = null;
  auth.expireSession.mockClear();
  fetchMock = vi.fn();
  vi.stubGlobal("fetch", fetchMock);
});

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

describe("LessonProgressProvider", () => {
  it("does nothing for a signed-out reader", () => {
    const { result } = render();
    expect(result.current.status).toBe("signed-out");
    expect(result.current.done.size).toBe(0);
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("loads the signed-in reader's done lessons", async () => {
    auth.user = { id: "a" };
    fetchMock.mockResolvedValueOnce(json({ done: ["what-tarot-is"] }));
    const { result } = render();
    expect(result.current.status).toBe("loading");

    await waitFor(() => expect(result.current.status).toBe("ready"));
    expect([...result.current.done]).toEqual(["what-tarot-is"]);
    expect(fetchMock).toHaveBeenCalledWith("/api/lesson-progress");
  });

  it("reports a failed load and loads again on reload", async () => {
    auth.user = { id: "a" };
    fetchMock.mockResolvedValueOnce(json({ error: "x" }, 500));
    const { result } = render();
    await waitFor(() => expect(result.current.status).toBe("error"));

    fetchMock.mockResolvedValueOnce(json({ done: ["reading-one-card"] }));
    act(() => result.current.reload());
    expect(result.current.status).toBe("loading");
    await waitFor(() => expect(result.current.status).toBe("ready"));
    expect([...result.current.done]).toEqual(["reading-one-card"]);
  });

  it("shows the reader as signed out when the load is refused with a 401", async () => {
    auth.user = { id: "a" };
    fetchMock.mockResolvedValueOnce(json({ error: "Unauthorized" }, 401));
    const { result } = render();
    await waitFor(() => expect(result.current.status).toBe("error"));
    expect(auth.expireSession).toHaveBeenCalledOnce();
  });

  async function ready(done: string[] = []) {
    auth.user = { id: "a" };
    fetchMock.mockResolvedValueOnce(json({ done }));
    const view = render();
    await waitFor(() => expect(view.result.current.status).toBe("ready"));
    return view;
  }

  it("marks a lesson with PUT, at once, and keeps it", async () => {
    const { result } = await ready();
    const settle = deferred();

    let toggled!: Promise<void>;
    act(() => {
      toggled = result.current.toggle("what-tarot-is");
    });
    expect(result.current.done.has("what-tarot-is")).toBe(true);
    expect(result.current.saving.has("what-tarot-is")).toBe(true);

    await act(async () => {
      settle(json({ ok: true }));
      await toggled;
    });
    expect(fetchMock).toHaveBeenLastCalledWith("/api/lesson-progress/what-tarot-is", { method: "PUT" });
    expect(result.current.done.has("what-tarot-is")).toBe(true);
    expect(result.current.saving.size).toBe(0);
    expect(result.current.saveFailedFor).toBeNull();
  });

  it("unmarks a done lesson with DELETE", async () => {
    const { result } = await ready(["what-tarot-is"]);
    fetchMock.mockResolvedValueOnce(json({ ok: true }));

    await act(() => result.current.toggle("what-tarot-is"));
    expect(fetchMock).toHaveBeenLastCalledWith("/api/lesson-progress/what-tarot-is", { method: "DELETE" });
    expect(result.current.done.has("what-tarot-is")).toBe(false);
  });

  it("undoes a change that failed, says which lesson, and clears the message on the next try", async () => {
    const { result } = await ready();
    fetchMock.mockResolvedValueOnce(json({ error: "x" }, 500));

    await act(() => result.current.toggle("what-tarot-is"));
    expect(result.current.done.has("what-tarot-is")).toBe(false);
    expect(result.current.saveFailedFor).toBe("what-tarot-is");

    fetchMock.mockResolvedValueOnce(json({ ok: true }));
    await act(() => result.current.toggle("reading-one-card"));
    expect(result.current.saveFailedFor).toBeNull();
    expect(result.current.done.has("reading-one-card")).toBe(true);
  });

  it("undoes a change when the request can't be sent at all", async () => {
    const { result } = await ready(["what-tarot-is"]);
    fetchMock.mockRejectedValueOnce(new TypeError("offline"));

    await act(() => result.current.toggle("what-tarot-is"));
    expect(result.current.done.has("what-tarot-is")).toBe(true);
    expect(result.current.saveFailedFor).toBe("what-tarot-is");
  });

  it("sends one request for a lesson pressed twice while it is saving", async () => {
    const { result } = await ready();
    const settle = deferred();

    let first!: Promise<void>;
    act(() => {
      first = result.current.toggle("what-tarot-is");
    });
    await act(() => result.current.toggle("what-tarot-is"));
    await act(async () => {
      settle(json({ ok: true }));
      await first;
    });
    expect(fetchMock).toHaveBeenCalledTimes(2); // the load, and one save
  });

  it("changes nothing when the progress hasn't loaded", async () => {
    auth.user = { id: "a" };
    fetchMock.mockResolvedValueOnce(json({ error: "x" }, 500));
    const { result } = render();
    await waitFor(() => expect(result.current.status).toBe("error"));

    await act(() => result.current.toggle("what-tarot-is"));
    expect(fetchMock).toHaveBeenCalledTimes(1);
    expect(result.current.done.size).toBe(0);
  });

  it("shows the reader as signed out when a save is refused with a 401", async () => {
    const { result } = await ready();
    fetchMock.mockResolvedValueOnce(json({ error: "Unauthorized" }, 401));

    await act(() => result.current.toggle("what-tarot-is"));
    expect(auth.expireSession).toHaveBeenCalledOnce();
    expect(result.current.done.has("what-tarot-is")).toBe(false);
  });

  it("doesn't sign out a new session when a stale save is refused after the reader changed", async () => {
    const { result, rerender } = await ready();
    const settle = deferred();
    act(() => {
      void result.current.toggle("what-tarot-is");
    });

    // Another reader signs in before the first one's request comes back.
    auth.user = { id: "b" };
    fetchMock.mockResolvedValueOnce(json({ done: [] }));
    rerender();
    await waitFor(() => expect(result.current.status).toBe("ready"));
    await act(async () => {
      settle(json({ error: "Unauthorized" }, 401));
      await Promise.resolve();
    });
    expect(auth.expireSession).not.toHaveBeenCalled();
  });

  it("starts from nothing for the next reader, with no leftover progress or error", async () => {
    const { result, rerender } = await ready(["what-tarot-is"]);
    fetchMock.mockResolvedValueOnce(json({ error: "x" }, 500));
    await act(() => result.current.toggle("reading-one-card"));
    expect(result.current.saveFailedFor).toBe("reading-one-card");

    auth.user = { id: "b" };
    fetchMock.mockResolvedValueOnce(json({ done: ["reading-three-cards"] }));
    rerender();
    expect(result.current.status).toBe("loading");
    expect(result.current.done.size).toBe(0);
    expect(result.current.saveFailedFor).toBeNull();
    await waitFor(() => expect(result.current.status).toBe("ready"));
    expect([...result.current.done]).toEqual(["reading-three-cards"]);

    auth.user = null;
    rerender();
    expect(result.current.status).toBe("signed-out");
    expect(result.current.done.size).toBe(0);
  });
});

describe("useLessonProgress", () => {
  it("must be used inside the provider", () => {
    vi.spyOn(console, "error").mockImplementation(() => {});
    expect(() => renderHook(() => useLessonProgress())).toThrow(/LessonProgressProvider/);
  });
});
