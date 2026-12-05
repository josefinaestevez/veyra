import { describe, expect, it, vi } from "vitest";
import {
  errorMessage,
  initialState,
  loadReading,
  loadSuggestions,
  readingReducer,
  retryStep,
  type Action,
} from "./useReading";
import { BUSY_ERROR, BusyError } from "@/lib/api";
import { drawCards, spreadFromIds } from "@/lib/cards";
import { ReadingResponse, ReadingState } from "@/types";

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
      { type: "FETCH_ERROR", error: "boom" },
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
    const state = run([{ type: "RESTORE", pending: { drawnCards: cards, intention: "Q?", reading } }]);

    expect(state).toMatchObject({ phase: "result", drawnCards: cards, intention: "Q?", reading, restored: true });
  });

  it("keeps the deck choice when restoring", () => {
    const state = run([
      { type: "SET_DECK_FILTER", filter: "full" },
      { type: "RESTORE", pending: { drawnCards: cards, intention: null, reading } },
    ]);
    expect(state.deckFilter).toBe("full");
  });

  it("clears the restored flag on a new reading", () => {
    const restored = run([{ type: "RESTORE", pending: { drawnCards: cards, intention: null, reading } }]);

    expect(run([{ type: "RESET" }], restored).restored).toBe(false);
    expect(run([{ type: "BEGIN_INTENTION" }], restored).restored).toBe(false);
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
      restored: false,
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
    const failed = run([{ type: "BEGIN_INTENTION" }, { type: "SUGGEST_START" }, { type: "SUGGEST_ERROR", error: "x" }]);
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
    const state = run([{ type: "BEGIN_INTENTION" }, { type: "SUGGEST_START" }, { type: "SUGGEST_ERROR", error: "nope" }]);
    expect(state).toMatchObject({ phase: "error", error: "nope", drawnCards: [] });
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
    const failed = run([{ type: "START_DRAW", cards }, { type: "FETCH_START" }, { type: "FETCH_ERROR", error: "x" }]);
    expect(run([{ type: "FETCH_START" }], failed)).toMatchObject({ phase: "loading", error: null });
  });

  it("FETCH_SUCCESS shows the reading", () => {
    const state = run([{ type: "START_DRAW", cards }, { type: "FETCH_START" }, { type: "FETCH_SUCCESS", reading }]);
    expect(state).toMatchObject({ phase: "result", reading, drawnCards: cards, error: null, restored: false });
  });

  it("FETCH_ERROR moves to error with the message", () => {
    const state = run([{ type: "START_DRAW", cards }, { type: "FETCH_START" }, { type: "FETCH_ERROR", error: "boom" }]);
    expect(state).toMatchObject({ phase: "error", error: "boom", reading: null });
  });

  it("RESTORE replaces any state in progress", () => {
    const busy = run([{ type: "START_DRAW", cards }, { type: "FETCH_START" }, { type: "FETCH_ERROR", error: "x" }]);
    const state = run([{ type: "RESTORE", pending: { drawnCards: cards, intention: null, reading } }], busy);
    expect(state).toEqual({ ...initialState, phase: "result", drawnCards: cards, reading, restored: true });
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

describe("errorMessage", () => {
  it("maps a quota error to BUSY_ERROR", () => {
    expect(errorMessage(new BusyError())).toBe(BUSY_ERROR);
  });

  it("keeps the message of any other error", () => {
    expect(errorMessage(new Error("Reading request failed (500): oops"))).toBe("Reading request failed (500): oops");
  });

  it("falls back to a generic message for non-errors", () => {
    expect(errorMessage("string thrown")).toBe("Something went wrong");
    expect(errorMessage(undefined)).toBe("Something went wrong");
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

    expect(fetcher).toHaveBeenCalledWith("work", "es");
    expect(actions).toEqual([{ type: "SUGGEST_START" }, { type: "SUGGEST_SUCCESS", questions: ["A?", "B?", "C?"] }]);
  });

  it("dispatches the error message on failure", async () => {
    const { actions, dispatch } = recorder();

    await loadSuggestions(dispatch, "work", "en", vi.fn().mockRejectedValue(new Error("Suggestion request failed")));

    expect(actions).toEqual([{ type: "SUGGEST_START" }, { type: "SUGGEST_ERROR", error: "Suggestion request failed" }]);
  });

  it("dispatches BUSY_ERROR when the model is out of quota", async () => {
    const { actions, dispatch } = recorder();

    await loadSuggestions(dispatch, "work", "en", vi.fn().mockRejectedValue(new BusyError()));

    expect(actions.at(-1)).toEqual({ type: "SUGGEST_ERROR", error: BUSY_ERROR });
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

    expect(fetcher).toHaveBeenCalledWith(cards, "es", "Q?");
    expect(actions).toEqual([{ type: "FETCH_START" }, { type: "FETCH_SUCCESS", reading }]);
  });

  it("dispatches the error message on failure", async () => {
    const { actions, dispatch } = recorder();

    await loadReading(dispatch, { drawnCards: cards, intention: null }, "en", vi.fn().mockRejectedValue(new Error("down")));

    expect(actions).toEqual([{ type: "FETCH_START" }, { type: "FETCH_ERROR", error: "down" }]);
  });

  it("dispatches BUSY_ERROR when the model is out of quota", async () => {
    const { actions, dispatch } = recorder();

    await loadReading(dispatch, { drawnCards: cards, intention: null }, "en", vi.fn().mockRejectedValue(new BusyError()));

    expect(actions.at(-1)).toEqual({ type: "FETCH_ERROR", error: BUSY_ERROR });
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
    const failed = run([{ type: "START_DRAW", cards }, { type: "FETCH_START" }, { type: "FETCH_ERROR", error: "x" }]);
    expect(retryStep(failed)).toBe("resubmit");
  });

  it("goes back to the menu after a failed suggestion", () => {
    const failed = run([{ type: "BEGIN_INTENTION" }, { type: "SUGGEST_START" }, { type: "SUGGEST_ERROR", error: "x" }]);
    expect(retryStep(failed)).toBe("restart");
    expect(run([{ type: "BEGIN_INTENTION" }], failed)).toMatchObject({ phase: "intention", error: null });
  });
});
