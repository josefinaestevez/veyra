import { describe, expect, it } from "vitest";
import { initialState, readingReducer, type Action } from "./useReading";
import { spreadFromIds } from "@/lib/cards";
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
