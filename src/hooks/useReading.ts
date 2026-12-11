"use client";

import { useReducer, useCallback, useEffect, useRef, type Dispatch } from "react";
import { drawCards } from "@/lib/cards";
import { BusyError, LimitError, TimeoutError, fetchReading } from "@/lib/api";
import { Language } from "@/lib/translations";
import { DEFAULT_READING_TYPE, type ReadingType } from "@/lib/spreads";

/** A reading restored after sign-in has no type: a single card can only be a daily card. */
function typeOf(state: Pick<ReadingState, "drawnCards" | "readingType">): ReadingType {
  return state.readingType ?? (state.drawnCards.length === 1 ? "daily" : DEFAULT_READING_TYPE);
}
import type { PendingReading } from "@/lib/pending-reading";
import { DrawnCard, ReadingError, ReadingResponse, ReadingState, ResumedSave } from "@/types";

// ─── Actions ──────────────────────────────────────────────────────────────────

export type Action =
  /** `readingType`: open on that type's question step (a lesson's link), not the menu. */
  | { type: "BEGIN_INTENTION"; readingType?: ReadingType }
  | { type: "START_DRAW"; readingType: ReadingType; intention: string | null; cards: DrawnCard[] }
  | { type: "FETCH_START" }
  | { type: "FETCH_SUCCESS"; reading: ReadingResponse }
  | { type: "FETCH_ERROR"; error: ReadingError }
  | { type: "RESTORE"; pending: PendingReading; resume: ResumedSave }
  | { type: "RESET" };

// ─── Reducer ──────────────────────────────────────────────────────────────────

export const initialState: ReadingState = {
  phase: "idle",
  drawnCards: [],
  reading: null,
  error: null,
  intention: null,
  readingType: null,
  resume: null,
};

export function readingReducer(state: ReadingState, action: Action): ReadingState {
  switch (action.type) {
    case "BEGIN_INTENTION":
      return { ...initialState, phase: "intention", readingType: action.readingType ?? null };

    case "START_DRAW":
      return {
        ...state,
        phase: "drawing",
        readingType: action.readingType,
        intention: action.intention,
        drawnCards: action.cards,
      };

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
 * What went wrong, as the page needs to know it: "busy" for quota errors,
 * "limit" for the caller's own rate limit and "timeout" for requests that got no answer, so the page can show a specific
 * message instead of the generic one.
 */
export function readingError(err: unknown): ReadingError {
  if (err instanceof BusyError) return "busy";
  if (err instanceof LimitError) return "limit";
  if (err instanceof TimeoutError) return "timeout";
  return "failed";
}

// ─── Requests ─────────────────────────────────────────────────────────────────

/**
 * How long the reader waits for /api/reading. The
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
  { signal, timeoutMs = REQUEST_TIMEOUT_MS }: RequestOptions = {}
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

/**
 * Asks for the reading of the drawn cards: FETCH_START, then FETCH_SUCCESS or
 * FETCH_ERROR. Does nothing until cards are drawn.
 */
export async function loadReading(
  dispatch: Dispatch<Action>,
  state: Pick<ReadingState, "drawnCards" | "intention" | "readingType">,
  language: Language,
  fetcher: typeof fetchReading = fetchReading,
  options: RequestOptions = {}
): Promise<void> {
  if (state.drawnCards.length === 0) return;
  dispatch({ type: "FETCH_START" });
  try {
    const reading = await withTimeout(
      (signal) => fetcher(typeOf(state), state.drawnCards, language, state.intention, signal),
      options
    );
    if (!options.signal?.aborted) dispatch({ type: "FETCH_SUCCESS", reading });
  } catch (err) {
    if (!options.signal?.aborted) dispatch({ type: "FETCH_ERROR", error: readingError(err) });
  }
}

/**
 * What retry does after an error. A failed reading keeps its cards and
 * intention, so it asks for the same reading again. With no cards drawn
 * yet, it goes back to the menu.
 */
export function retryStep(state: Pick<ReadingState, "drawnCards">): "resubmit" | "restart" {
  return state.drawnCards.length > 0 ? "resubmit" : "restart";
}

// ─── Hook ─────────────────────────────────────────────────────────────────────

export interface UseReadingReturn extends ReadingState {
  /** Opens the menu, or a reading type's question step when one is given. */
  beginIntention: (readingType?: ReadingType) => void;
  /** Draws the cards of a reading type, with the reader's question or null for an open reading. */
  draw: (readingType: ReadingType, intention: string | null) => void;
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
  const beginIntention = useCallback(
    (readingType?: ReadingType) => {
      cancelRequest();
      dispatch({ type: "BEGIN_INTENTION", readingType });
    },
    [cancelRequest]
  );

  const draw = useCallback((readingType: ReadingType, intention: string | null) => {
    dispatch({ type: "START_DRAW", readingType, intention, cards: drawCards(readingType) });
  }, []);

  /** Submit drawn cards + intention to the reading API */
  const submitReading = useCallback(
    () =>
      loadReading(
        dispatch,
        { drawnCards: state.drawnCards, intention: state.intention, readingType: state.readingType },
        language,
        fetchReading,
        nextRequest()
      ),
    [state.drawnCards, state.intention, state.readingType, language, nextRequest]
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
    draw,
    submitReading,
    retry,
    restore,
    reset,
  };
}
