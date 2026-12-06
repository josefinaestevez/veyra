import { afterEach, describe, expect, it, vi } from "vitest";
import {
  readingError,
  initialState,
  loadReading,
  loadSuggestions,
  readingReducer,
  REQUEST_TIMEOUT_MS,
  retryStep,
  withTimeout,
  type Action,
} from "./useReading";
import { BusyError, TimeoutError } from "@/lib/api";
import { GEMINI_DEADLINE_MS } from "@/lib/gemini";
import { drawCards, spreadFromIds } from "@/lib/cards";
import { ReadingResponse, ReadingState } from "@/types";

const resume = { nonce: "n1", userId: null, autoSave: true };
const cards = spreadFromIds(["the-fool", "the-magician", "the-high-priestess"])!;
const reading: ReadingResponse = {
  title: "Title",
  summary: "Summary",
  position_labels: ["a", "b", "c"],
  interpretations: [0, 1, 2].map((i) => ({ short: `s${i}`, long: `l${i}` })),
  reflection_questions: [],
  actions: [],
  closing: "Closing",
};

function run(actions: Action[], state: ReadingState = initialState): ReadingState {
  return actions.reduce(readingReducer, state);
}

describe("readingReducer", () => {
  it("keeps the drawn cards and intention when the reading request fails", () => {
    const state = run([
      { type: "BEGIN_INTENTION" },
      { type: "SET_INTENTION", intention: "What now?" },
      { type: "START_DRAW", cards },
      { type: "FETCH_START" },
      { type: "FETCH_ERROR", error: "failed" },
    ]);

    expect(state.phase).toBe("error");
    expect(state.drawnCards).toBe(cards);
    expect(state.intention).toBe("What now?");

    // Retrying goes through FETCH_START again with the same spread.
    const retried = run([{ type: "FETCH_START" }, { type: "FETCH_SUCCESS", reading }], state);
    expect(retried.phase).toBe("result");
    expect(retried.drawnCards).toBe(cards);
    expect(retried.intention).toBe("What now?");
    expect(retried.error).toBeNull();
  });

  it("restores a reading kept across sign-in and flags it for saving", () => {
    const state = run([{ type: "RESTORE", pending: { drawnCards: cards, intention: "Q?", reading }, resume }]);

    expect(state).toMatchObject({ phase: "result", drawnCards: cards, intention: "Q?", reading, resume });
  });

  it("keeps the deck choice when restoring", () => {
    const state = run([
      { type: "SET_DECK_FILTER", filter: "full" },
      { type: "RESTORE", pending: { drawnCards: cards, intention: null, reading }, resume },
    ]);
    expect(state.deckFilter).toBe("full");
  });

  it("clears the pending save on a new reading", () => {
    const restored = run([{ type: "RESTORE", pending: { drawnCards: cards, intention: null, reading }, resume }]);

    expect(run([{ type: "RESET" }], restored).resume).toBeNull();
    expect(run([{ type: "BEGIN_INTENTION" }], restored).resume).toBeNull();
  });
});

describe("readingReducer transitions", () => {
  it("starts idle with the major arcana deck", () => {
    expect(initialState).toEqual({
      phase: "idle",
      drawnCards: [],
      reading: null,
      error: null,
      intention: null,
      suggestedQuestions: [],
      deckFilter: "major",
      resume: null,
    });
  });

  it("BEGIN_INTENTION clears the previous reading but keeps the deck choice", () => {
    const previous = run([
      { type: "SET_DECK_FILTER", filter: "full" },
      { type: "SET_INTENTION", intention: "Old?" },
      { type: "START_DRAW", cards },
      { type: "FETCH_START" },
      { type: "FETCH_SUCCESS", reading },
    ]);

    expect(run([{ type: "BEGIN_INTENTION" }], previous)).toEqual({
      ...initialState,
      phase: "intention",
      deckFilter: "full",
    });
  });

  it("SET_DECK_FILTER changes only the deck", () => {
    const state = run([{ type: "BEGIN_INTENTION" }]);
    expect(run([{ type: "SET_DECK_FILTER", filter: "full" }], state)).toEqual({ ...state, deckFilter: "full" });
  });

  it("SET_INTENTION stores the question without changing phase", () => {
    const state = run([{ type: "BEGIN_INTENTION" }, { type: "SET_INTENTION", intention: "Where to?" }]);
    expect(state).toMatchObject({ phase: "intention", intention: "Where to?" });
  });

  it("SUGGEST_START moves to suggesting and clears an earlier error", () => {
    const failed = run([
      { type: "BEGIN_INTENTION" },
      { type: "SUGGEST_START" },
      { type: "SUGGEST_ERROR", error: "failed" },
    ]);
    expect(run([{ type: "SUGGEST_START" }], failed)).toMatchObject({ phase: "suggesting", error: null });
  });

  it("SUGGEST_SUCCESS returns to the intention screen with the questions", () => {
    const state = run([
      { type: "BEGIN_INTENTION" },
      { type: "SUGGEST_START" },
      { type: "SUGGEST_SUCCESS", questions: ["A?", "B?", "C?"] },
    ]);
    expect(state).toMatchObject({ phase: "intention", suggestedQuestions: ["A?", "B?", "C?"], error: null });
  });

  it("SUGGEST_ERROR moves to error with the message and no cards", () => {
    const state = run([
      { type: "BEGIN_INTENTION" },
      { type: "SUGGEST_START" },
      { type: "SUGGEST_ERROR", error: "failed" },
    ]);
    expect(state).toMatchObject({ phase: "error", error: "failed", drawnCards: [] });
  });

  it("PICK_SUGGESTED stores the chosen question as the intention", () => {
    const state = run([
      { type: "BEGIN_INTENTION" },
      { type: "SUGGEST_SUCCESS", questions: ["A?", "B?"] },
      { type: "PICK_SUGGESTED", question: "B?" },
    ]);
    expect(state).toMatchObject({ phase: "intention", intention: "B?", suggestedQuestions: ["A?", "B?"] });
  });

  it("START_DRAW moves to drawing with the cards and keeps the intention", () => {
    const state = run([
      { type: "BEGIN_INTENTION" },
      { type: "SET_INTENTION", intention: "Q?" },
      { type: "START_DRAW", cards },
    ]);
    expect(state).toMatchObject({ phase: "drawing", drawnCards: cards, intention: "Q?" });
  });

  it("START_DRAW without an intention is a blind reading", () => {
    const quick = drawCards(1, "major");
    const state = run([{ type: "BEGIN_INTENTION" }, { type: "START_DRAW", cards: quick }]);
    expect(state).toMatchObject({ phase: "drawing", drawnCards: quick, intention: null });
  });

  it("FETCH_START moves to loading and clears an earlier error", () => {
    const failed = run([
      { type: "START_DRAW", cards },
      { type: "FETCH_START" },
      { type: "FETCH_ERROR", error: "failed" },
    ]);
    expect(run([{ type: "FETCH_START" }], failed)).toMatchObject({ phase: "loading", error: null });
  });

  it("FETCH_SUCCESS shows the reading", () => {
    const state = run([{ type: "START_DRAW", cards }, { type: "FETCH_START" }, { type: "FETCH_SUCCESS", reading }]);
    expect(state).toMatchObject({ phase: "result", reading, drawnCards: cards, error: null, resume: null });
  });

  it("FETCH_ERROR moves to error with the message", () => {
    const state = run([
      { type: "START_DRAW", cards },
      { type: "FETCH_START" },
      { type: "FETCH_ERROR", error: "failed" },
    ]);
    expect(state).toMatchObject({ phase: "error", error: "failed", reading: null });
  });

  it("RESTORE replaces any state in progress", () => {
    const busy = run([
      { type: "START_DRAW", cards },
      { type: "FETCH_START" },
      { type: "FETCH_ERROR", error: "failed" },
    ]);
    const state = run([{ type: "RESTORE", pending: { drawnCards: cards, intention: null, reading }, resume }], busy);
    expect(state).toEqual({ ...initialState, phase: "result", drawnCards: cards, reading, resume });
  });

  it("RESET returns to the initial state, deck choice included", () => {
    const state = run([
      { type: "SET_DECK_FILTER", filter: "full" },
      { type: "START_DRAW", cards },
      { type: "FETCH_START" },
      { type: "FETCH_SUCCESS", reading },
      { type: "RESET" },
    ]);
    expect(state).toBe(initialState);
  });

  it("does not mutate the previous state", () => {
    const before = run([{ type: "BEGIN_INTENTION" }]);
    const snapshot = structuredClone(before);
    readingReducer(before, { type: "START_DRAW", cards });
    expect(before).toEqual(snapshot);
  });
});

describe("readingError", () => {
  it("maps a quota error to busy", () => {
    expect(readingError(new BusyError())).toBe("busy");
  });

  it("maps a timeout to timeout", () => {
    expect(readingError(new TimeoutError())).toBe("timeout");
  });

  it("maps any other error, or a non-error, to failed", () => {
    expect(readingError(new Error("Reading request failed (500): oops"))).toBe("failed");
    expect(readingError("string thrown")).toBe("failed");
    expect(readingError(undefined)).toBe("failed");
  });
});

/** Records the actions a flow dispatches. */
function recorder() {
  const actions: Action[] = [];
  return { actions, dispatch: (action: Action) => void actions.push(action) };
}

describe("loadSuggestions", () => {
  it("dispatches the questions on success", async () => {
    const { actions, dispatch } = recorder();
    const fetcher = vi.fn().mockResolvedValue(["A?", "B?", "C?"]);

    await loadSuggestions(dispatch, "work", "es", fetcher);

    expect(fetcher).toHaveBeenCalledWith("work", "es", expect.any(AbortSignal));
    expect(actions).toEqual([{ type: "SUGGEST_START" }, { type: "SUGGEST_SUCCESS", questions: ["A?", "B?", "C?"] }]);
  });

  it("dispatches the failed error on any other failure", async () => {
    const { actions, dispatch } = recorder();

    await loadSuggestions(dispatch, "work", "en", vi.fn().mockRejectedValue(new Error("Suggestion request failed")));

    expect(actions).toEqual([{ type: "SUGGEST_START" }, { type: "SUGGEST_ERROR", error: "failed" }]);
  });

  it("dispatches the busy error when the model is out of quota", async () => {
    const { actions, dispatch } = recorder();

    await loadSuggestions(dispatch, "work", "en", vi.fn().mockRejectedValue(new BusyError()));

    expect(actions.at(-1)).toEqual({ type: "SUGGEST_ERROR", error: "busy" });
  });
});

describe("loadReading", () => {
  it("does nothing before cards are drawn", async () => {
    const { actions, dispatch } = recorder();
    const fetcher = vi.fn();

    await loadReading(dispatch, { drawnCards: [], intention: "Q?" }, "en", fetcher);

    expect(fetcher).not.toHaveBeenCalled();
    expect(actions).toEqual([]);
  });

  it("sends the cards and intention and dispatches the reading", async () => {
    const { actions, dispatch } = recorder();
    const fetcher = vi.fn().mockResolvedValue(reading);

    await loadReading(dispatch, { drawnCards: cards, intention: "Q?" }, "es", fetcher);

    expect(fetcher).toHaveBeenCalledWith(cards, "es", "Q?", expect.any(AbortSignal));
    expect(actions).toEqual([{ type: "FETCH_START" }, { type: "FETCH_SUCCESS", reading }]);
  });

  it("dispatches the failed error on any other failure", async () => {
    const { actions, dispatch } = recorder();

    await loadReading(
      dispatch,
      { drawnCards: cards, intention: null },
      "en",
      vi.fn().mockRejectedValue(new Error("down")),
    );

    expect(actions).toEqual([{ type: "FETCH_START" }, { type: "FETCH_ERROR", error: "failed" }]);
  });

  it("dispatches the busy error when the model is out of quota", async () => {
    const { actions, dispatch } = recorder();

    await loadReading(
      dispatch,
      { drawnCards: cards, intention: null },
      "en",
      vi.fn().mockRejectedValue(new BusyError()),
    );

    expect(actions.at(-1)).toEqual({ type: "FETCH_ERROR", error: "busy" });
  });

  it("ends in the result phase when driven through the reducer", async () => {
    let state = run([{ type: "START_DRAW", cards }]);
    const dispatch = (action: Action) => void (state = readingReducer(state, action));

    await loadReading(dispatch, state, "en", vi.fn().mockResolvedValue(reading));

    expect(state).toMatchObject({ phase: "result", reading, drawnCards: cards });
  });
});

describe("retryStep", () => {
  it("asks for the same reading again after a failed reading", () => {
    const failed = run([
      { type: "START_DRAW", cards },
      { type: "FETCH_START" },
      { type: "FETCH_ERROR", error: "failed" },
    ]);
    expect(retryStep(failed)).toBe("resubmit");
  });

  it("goes back to the menu after a failed suggestion", () => {
    const failed = run([
      { type: "BEGIN_INTENTION" },
      { type: "SUGGEST_START" },
      { type: "SUGGEST_ERROR", error: "failed" },
    ]);
    expect(retryStep(failed)).toBe("restart");
    expect(run([{ type: "BEGIN_INTENTION" }], failed)).toMatchObject({ phase: "intention", error: null });
  });
});

/** A fetcher that never answers on its own, but rejects like fetch when its signal aborts. */
function hangingFetcher() {
  return vi.fn((...args: unknown[]) => {
    const signal = args.at(-1) as AbortSignal;
    return new Promise<never>((_, reject) => {
      signal.addEventListener("abort", () => reject(new DOMException("aborted", "AbortError")));
    });
  });
}

describe("request timeouts", () => {
  afterEach(() => vi.useRealTimers());

  it("waits longer than the server's Gemini deadline", () => {
    expect(REQUEST_TIMEOUT_MS).toBeGreaterThan(GEMINI_DEADLINE_MS);
  });

  it("withTimeout rejects with TimeoutError after the timeout, even if the request ignores its signal", async () => {
    vi.useFakeTimers();
    const result = withTimeout(() => new Promise(() => {}), { timeoutMs: 1000 });
    const settled = expect(result).rejects.toBeInstanceOf(TimeoutError);
    await vi.advanceTimersByTimeAsync(1000);
    await settled;
  });

  it("withTimeout aborts the request's signal on timeout", async () => {
    vi.useFakeTimers();
    let seen: AbortSignal | undefined;
    const result = withTimeout(
      (signal) => {
        seen = signal;
        return new Promise(() => {});
      },
      { timeoutMs: 1000 },
    );
    const settled = expect(result).rejects.toBeInstanceOf(TimeoutError);
    await vi.advanceTimersByTimeAsync(999);
    expect(seen?.aborted).toBe(false);
    await vi.advanceTimersByTimeAsync(1);
    await settled;
    expect(seen?.aborted).toBe(true);
  });

  it("withTimeout clears its timer once the request answers", async () => {
    vi.useFakeTimers();
    await expect(withTimeout(async () => "ok", { timeoutMs: 1000 })).resolves.toBe("ok");
    expect(vi.getTimerCount()).toBe(0);
  });

  it("a reading that never answers ends in a timeout error after REQUEST_TIMEOUT_MS", async () => {
    vi.useFakeTimers();
    let state = run([{ type: "START_DRAW", cards }]);
    const dispatch = (action: Action) => void (state = readingReducer(state, action));

    const done = loadReading(dispatch, state, "en", hangingFetcher());
    await vi.advanceTimersByTimeAsync(REQUEST_TIMEOUT_MS - 1);
    expect(state.phase).toBe("loading");
    await vi.advanceTimersByTimeAsync(1);
    await done;

    expect(state).toMatchObject({ phase: "error", error: "timeout", drawnCards: cards });
    expect(retryStep(state)).toBe("resubmit");
  });

  it("suggestions that never answer end in a timeout error", async () => {
    vi.useFakeTimers();
    const { actions, dispatch } = recorder();

    const done = loadSuggestions(dispatch, "work", "en", hangingFetcher(), { timeoutMs: 500 });
    await vi.advanceTimersByTimeAsync(500);
    await done;

    expect(actions).toEqual([{ type: "SUGGEST_START" }, { type: "SUGGEST_ERROR", error: "timeout" }]);
  });
});

describe("aborting a request", () => {
  afterEach(() => vi.useRealTimers());

  it("a reading aborted by the reader dispatches nothing after FETCH_START", async () => {
    const { actions, dispatch } = recorder();
    const controller = new AbortController();
    const fetcher = hangingFetcher();

    const done = loadReading(dispatch, { drawnCards: cards, intention: null }, "en", fetcher, {
      signal: controller.signal,
    });
    controller.abort();
    await done;

    expect(actions).toEqual([{ type: "FETCH_START" }]);
    // The abort reaches the request itself, so fetch cancels it.
    expect((fetcher.mock.calls[0].at(-1) as AbortSignal).aborted).toBe(true);
  });

  it("an answer that arrives after the abort is ignored", async () => {
    const { actions, dispatch } = recorder();
    const controller = new AbortController();
    let answer!: (r: ReadingResponse) => void;
    const fetcher = vi.fn(() => new Promise<ReadingResponse>((resolve) => (answer = resolve)));

    const done = loadReading(dispatch, { drawnCards: cards, intention: null }, "en", fetcher, {
      signal: controller.signal,
    });
    answer(reading);
    controller.abort();
    await done;

    expect(actions).toEqual([{ type: "FETCH_START" }]);
  });

  it("suggestions aborted by the reader dispatch nothing after SUGGEST_START", async () => {
    const { actions, dispatch } = recorder();
    const controller = new AbortController();

    const done = loadSuggestions(dispatch, "work", "en", hangingFetcher(), { signal: controller.signal });
    controller.abort();
    await done;

    expect(actions).toEqual([{ type: "SUGGEST_START" }]);
  });

  it("an abort does not leave the timeout running", async () => {
    vi.useFakeTimers();
    const controller = new AbortController();
    const result = withTimeout(() => new Promise(() => {}), { signal: controller.signal, timeoutMs: 1000 });
    controller.abort();
    await expect(result).rejects.toMatchObject({ name: "AbortError" });
    expect(vi.getTimerCount()).toBe(0);
  });
});
