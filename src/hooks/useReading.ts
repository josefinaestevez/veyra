"use client";

import { useReducer, useCallback, useEffect, useRef, type Dispatch } from "react";
import { drawCards } from "@/lib/cards";
import { BUSY_ERROR, BusyError, TIMEOUT_ERROR, TimeoutError, fetchReading, fetchSuggestions } from "@/lib/api";
import { Language } from "@/lib/translations";
import type { PendingReading } from "@/lib/pending-reading";
import { DeckFilter, DrawnCard, ReadingResponse, ReadingState, ResumedSave } from "@/types";

// ─── Actions ──────────────────────────────────────────────────────────────────

export type Action =
  | { type: "BEGIN_INTENTION" }
  | { type: "SET_INTENTION"; intention: string }
  | { type: "SUGGEST_START" }
  | { type: "SUGGEST_SUCCESS"; questions: string[] }
  | { type: "SUGGEST_ERROR"; error: string }
  | { type: "PICK_SUGGESTED"; question: string }
  | { type: "START_DRAW"; cards: DrawnCard[] }
  | { type: "FETCH_START" }
  | { type: "FETCH_SUCCESS"; reading: ReadingResponse }
  | { type: "FETCH_ERROR"; error: string }
  | { type: "SET_DECK_FILTER"; filter: DeckFilter }
  | { type: "RESTORE"; pending: PendingReading; resume: ResumedSave }
  | { type: "RESET" };

// ─── Reducer ──────────────────────────────────────────────────────────────────

export const initialState: ReadingState = {
  phase: "idle",
  drawnCards: [],
  reading: null,
  error: null,
  intention: null,
  suggestedQuestions: [],
  deckFilter: "major",
  resume: null,
};

export function readingReducer(state: ReadingState, action: Action): ReadingState {
  switch (action.type) {
    case "BEGIN_INTENTION":
      return { ...initialState, phase: "intention", deckFilter: state.deckFilter };

    case "SET_DECK_FILTER":
      return { ...state, deckFilter: action.filter };

    case "SET_INTENTION":
      return { ...state, intention: action.intention };

    case "SUGGEST_START":
      return { ...state, phase: "suggesting", error: null };

    case "SUGGEST_SUCCESS":
      return { ...state, phase: "intention", suggestedQuestions: action.questions };

    case "SUGGEST_ERROR":
      return { ...state, phase: "error", error: action.error };

    case "PICK_SUGGESTED":
      return { ...state, intention: action.question };

    // Preserve intention when moving to drawing
    case "START_DRAW":
      return { ...state, phase: "drawing", drawnCards: action.cards };

    case "FETCH_START":
      return { ...state, phase: "loading", error: null };

    case "FETCH_SUCCESS":
      return { ...state, phase: "result", reading: action.reading };

    case "FETCH_ERROR":
      return { ...state, phase: "error", error: action.error };

    case "RESTORE":
      return {
        ...initialState,
        phase: "result",
        drawnCards: action.pending.drawnCards,
        intention: action.pending.intention,
        reading: action.pending.reading,
        deckFilter: state.deckFilter,
        resume: action.resume,
      };

    case "RESET":
      return initialState;

    default: {
      const _exhaustive: never = action;
      return _exhaustive;
    }
  }
}

/**
 * BUSY_ERROR for quota errors and TIMEOUT_ERROR for requests that got no
 * answer, so the page can show a specific message instead of the generic one.
 */
export function errorMessage(err: unknown): string {
  if (err instanceof BusyError) return BUSY_ERROR;
  if (err instanceof TimeoutError) return TIMEOUT_ERROR;
  return err instanceof Error ? err.message : "Something went wrong";
}

// ─── Requests ─────────────────────────────────────────────────────────────────

/**
 * How long the reader waits for /api/reading or /api/suggest-questions. The
 * server gives Gemini at most GEMINI_DEADLINE_MS (18 s, in lib/gemini) across
 * all attempts and then answers with a clean error, so 25 s leaves room for
 * the network and a cold start: normally the server's own answer arrives
 * first, and this only fires when the request hangs.
 */
export const REQUEST_TIMEOUT_MS = 25_000;

export interface RequestOptions {
  /** Aborts the request without reporting an error (the reader moved on). */
  signal?: AbortSignal;
  timeoutMs?: number;
}

/**
 * Runs `run` with a signal that aborts after `timeoutMs` (rejecting with
 * TimeoutError) or when `signal` aborts (rejecting with its reason). Settles
 * on abort even if `run` ignores its signal.
 */
export async function withTimeout<T>(
  run: (signal: AbortSignal) => Promise<T>,
  { signal, timeoutMs = REQUEST_TIMEOUT_MS }: RequestOptions = {},
): Promise<T> {
  const controller = new AbortController();
  const abortFromCaller = () => controller.abort(signal?.reason);
  if (signal?.aborted) abortFromCaller();
  else signal?.addEventListener("abort", abortFromCaller, { once: true });
  const timer = setTimeout(() => controller.abort(new TimeoutError()), timeoutMs);

  const aborted = new Promise<never>((_, reject) => {
    const fail = () => reject(controller.signal.reason);
    if (controller.signal.aborted) fail();
    else controller.signal.addEventListener("abort", fail, { once: true });
  });

  try {
    return await Promise.race([run(controller.signal), aborted]);
  } catch (err) {
    // fetch rejects with its own AbortError; report why it was aborted instead.
    throw controller.signal.aborted ? controller.signal.reason : err;
  } finally {
    clearTimeout(timer);
    signal?.removeEventListener("abort", abortFromCaller);
  }
}

// ─── Async flows ──────────────────────────────────────────────────────────────
// Kept outside the hook so each branch can be tested with a plain dispatch.
// A request aborted through options.signal dispatches nothing after its start
// action: the reader has already moved on.

/** Asks for suggested questions: SUGGEST_START, then SUGGEST_SUCCESS or SUGGEST_ERROR. */
export async function loadSuggestions(
  dispatch: Dispatch<Action>,
  context: string,
  language: Language,
  fetcher: typeof fetchSuggestions = fetchSuggestions,
  options: RequestOptions = {},
): Promise<void> {
  dispatch({ type: "SUGGEST_START" });
  try {
    const questions = await withTimeout((signal) => fetcher(context, language, signal), options);
    if (!options.signal?.aborted) dispatch({ type: "SUGGEST_SUCCESS", questions });
  } catch (err) {
    if (!options.signal?.aborted) dispatch({ type: "SUGGEST_ERROR", error: errorMessage(err) });
  }
}

/**
 * Asks for the reading of the drawn cards: FETCH_START, then FETCH_SUCCESS or
 * FETCH_ERROR. Does nothing until cards are drawn.
 */
export async function loadReading(
  dispatch: Dispatch<Action>,
  state: Pick<ReadingState, "drawnCards" | "intention">,
  language: Language,
  fetcher: typeof fetchReading = fetchReading,
  options: RequestOptions = {},
): Promise<void> {
  if (state.drawnCards.length === 0) return;
  dispatch({ type: "FETCH_START" });
  try {
    const reading = await withTimeout(
      (signal) => fetcher(state.drawnCards, language, state.intention, signal),
      options,
    );
    if (!options.signal?.aborted) dispatch({ type: "FETCH_SUCCESS", reading });
  } catch (err) {
    if (!options.signal?.aborted) dispatch({ type: "FETCH_ERROR", error: errorMessage(err) });
  }
}

/**
 * What retry does after an error. A failed reading keeps its cards and
 * intention, so it asks for the same reading again. A failed suggestion has no
 * cards yet: back to the menu.
 */
export function retryStep(state: Pick<ReadingState, "drawnCards">): "resubmit" | "restart" {
  return state.drawnCards.length > 0 ? "resubmit" : "restart";
}

// ─── Hook ─────────────────────────────────────────────────────────────────────

export interface UseReadingReturn extends ReadingState {
  beginIntention: () => void;
  commitIntention: (intention: string) => void;
  requestSuggestions: (context: string) => Promise<void>;
  pickSuggestion: (question: string) => void;
  proceedBlind: () => void;
  proceedQuick: () => void;
  setDeckFilter: (filter: DeckFilter) => void;
  submitReading: () => Promise<void>;
  /** After an error: asks again for the same cards and intention, if any were drawn. */
  retry: () => void;
  /** Shows a reading kept across a sign-in redirect (see lib/pending-reading). */
  restore: (pending: PendingReading, resume: ResumedSave) => void;
  reset: () => void;
}

export function useReading(language: Language): UseReadingReturn {
  const [state, dispatch] = useReducer(readingReducer, initialState);

  // The request in flight, if any. Starting another one, going back to the
  // menu, resetting or leaving the page aborts it.
  const inFlight = useRef<AbortController | null>(null);
  const cancelRequest = useCallback(() => {
    inFlight.current?.abort();
    inFlight.current = null;
  }, []);
  const nextRequest = useCallback((): RequestOptions => {
    cancelRequest();
    inFlight.current = new AbortController();
    return { signal: inFlight.current.signal };
  }, [cancelRequest]);
  useEffect(() => cancelRequest, [cancelRequest]);

  /** Transition from idle → intention selection screen */
  const beginIntention = useCallback(() => {
    cancelRequest();
    dispatch({ type: "BEGIN_INTENTION" });
  }, [cancelRequest]);

  /** "I have a question" path — store intention then draw cards */
  const commitIntention = useCallback(
    (intention: string) => {
      dispatch({ type: "SET_INTENTION", intention });
      dispatch({ type: "START_DRAW", cards: drawCards(3, state.deckFilter) });
    },
    [state.deckFilter],
  );

  /** "Help me find one" path — fetch 3 suggested questions from Gemini */
  const requestSuggestions = useCallback(
    (context: string) => loadSuggestions(dispatch, context, language, fetchSuggestions, nextRequest()),
    [language, nextRequest],
  );

  /** User picks one of the 3 suggested questions, then draw cards */
  const pickSuggestion = useCallback(
    (question: string) => {
      dispatch({ type: "PICK_SUGGESTED", question });
      dispatch({ type: "START_DRAW", cards: drawCards(3, state.deckFilter) });
    },
    [state.deckFilter],
  );

  /** "Blind reading" path — draw cards with no intention */
  const proceedBlind = useCallback(() => {
    dispatch({ type: "START_DRAW", cards: drawCards(3, state.deckFilter) });
  }, [state.deckFilter]);

  /** "Quick read" path — draw a single card immediately, no intention */
  const proceedQuick = useCallback(() => {
    dispatch({ type: "START_DRAW", cards: drawCards(1, state.deckFilter) });
  }, [state.deckFilter]);

  const setDeckFilter = useCallback((filter: DeckFilter) => {
    dispatch({ type: "SET_DECK_FILTER", filter });
  }, []);

  /** Submit drawn cards + intention to the reading API */
  const submitReading = useCallback(
    () =>
      loadReading(
        dispatch,
        { drawnCards: state.drawnCards, intention: state.intention },
        language,
        fetchReading,
        nextRequest(),
      ),
    [state.drawnCards, state.intention, language, nextRequest],
  );

  const retry = useCallback(() => {
    if (retryStep({ drawnCards: state.drawnCards }) === "resubmit") {
      void submitReading();
    } else {
      beginIntention();
    }
  }, [state.drawnCards, submitReading, beginIntention]);

  const restore = useCallback((pending: PendingReading, resume: ResumedSave) => {
    dispatch({ type: "RESTORE", pending, resume });
  }, []);

  const reset = useCallback(() => {
    cancelRequest();
    dispatch({ type: "RESET" });
  }, [cancelRequest]);

  return {
    ...state,
    beginIntention,
    commitIntention,
    requestSuggestions,
    pickSuggestion,
    proceedBlind,
    proceedQuick,
    setDeckFilter,
    submitReading,
    retry,
    restore,
    reset,
  };
}
