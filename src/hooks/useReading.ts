"use client";

import { useReducer, useCallback } from "react";
import { drawCards } from "@/lib/cards";
import { fetchReading } from "@/lib/api";
import { DrawnCard, ReadingResponse, ReadingState } from "@/types";

// ─── Actions ──────────────────────────────────────────────────────────────────

type Action =
  | { type: "START_DRAW"; cards: DrawnCard[] }
  | { type: "FETCH_START" }
  | { type: "FETCH_SUCCESS"; reading: ReadingResponse }
  | { type: "FETCH_ERROR"; error: string }
  | { type: "RESET" };

// ─── Reducer ──────────────────────────────────────────────────────────────────

const initialState: ReadingState = {
  phase: "idle",
  drawnCards: [],
  reading: null,
  error: null,
};

function readingReducer(state: ReadingState, action: Action): ReadingState {
  switch (action.type) {
    case "START_DRAW":
      return { ...initialState, phase: "drawing", drawnCards: action.cards };

    case "FETCH_START":
      return { ...state, phase: "loading", error: null };

    case "FETCH_SUCCESS":
      return { ...state, phase: "result", reading: action.reading };

    case "FETCH_ERROR":
      return { ...state, phase: "error", error: action.error };

    case "RESET":
      return initialState;

    default: {
      // Exhaustiveness check — TypeScript will error if a case is missing
      const _exhaustive: never = action;
      return _exhaustive;
    }
  }
}

// ─── Hook ─────────────────────────────────────────────────────────────────────

export interface UseReadingReturn extends ReadingState {
  startDraw: () => void;
  submitReading: () => Promise<void>;
  reset: () => void;
}

export function useReading(): UseReadingReturn {
  const [state, dispatch] = useReducer(readingReducer, initialState);

  /** Draw 3 random cards and transition to the "drawing" phase. */
  const startDraw = useCallback(() => {
    const cards = drawCards(3);
    dispatch({ type: "START_DRAW", cards });
  }, []);

  /** Submit the drawn cards to the API and transition to "result" or "error". */
  const submitReading = useCallback(async () => {
    if (state.drawnCards.length === 0) return;
    dispatch({ type: "FETCH_START" });
    try {
      const reading = await fetchReading(state.drawnCards);
      dispatch({ type: "FETCH_SUCCESS", reading });
    } catch (err) {
      const message = err instanceof Error ? err.message : "Something went wrong";
      dispatch({ type: "FETCH_ERROR", error: message });
    }
  }, [state.drawnCards]);

  /** Reset everything back to the idle state. */
  const reset = useCallback(() => {
    dispatch({ type: "RESET" });
  }, []);

  return { ...state, startDraw, submitReading, reset };
}
