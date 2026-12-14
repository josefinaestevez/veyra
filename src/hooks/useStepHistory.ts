"use client";

import { useCallback, useEffect, useState } from "react";

/** Key of the history state that holds a reading's step. */
const STEP_KEY = "readingStep";

type StepState = { id: string; step: number };

/** The step a history entry holds for the reading `id`: 0 (the opening) for any other entry. */
export function stepOf(state: unknown, id: string): number {
  if (typeof state !== "object" || state === null) return 0;
  const saved = (state as Record<string, unknown>)[STEP_KEY] as Partial<StepState> | undefined;
  return saved?.id === id && typeof saved.step === "number" && saved.step > 0 ? saved.step : 0;
}

/**
 * The step of a step-by-step reading, kept in the browser's history (#256):
 * each step forward adds an entry at the same URL, so the browser's Back (or
 * a phone's back gesture) goes to the previous card instead of leaving the
 * reading, and Back from the opening leaves the page as before. The page's
 * own Back button goes through the history too, so both stay in step.
 *
 * The entries keep Next.js's own history state (spread from the current one)
 * and are marked with an id for this reading, so an entry left over from an
 * earlier reading opens a new one at its opening.
 */
export function useStepHistory() {
  const [id] = useState(() => `${Date.now().toString(36)}-${Math.random().toString(36).slice(2)}`);
  const [step, setStep] = useState(0);

  useEffect(() => {
    const onPopState = (event: PopStateEvent) => setStep(stepOf(event.state, id));
    window.addEventListener("popstate", onPopState);
    return () => window.removeEventListener("popstate", onPopState);
  }, [id]);

  /** One step forward, with its own history entry. */
  const forward = useCallback(() => {
    // The history entry, not React state, says where the reader is.
    const next = stepOf(window.history.state, id) + 1;
    window.history.pushState({ ...window.history.state, [STEP_KEY]: { id, step: next } }, "");
    setStep(next);
  }, [id]);

  /** One step back: the browser's Back, so the entry for this step goes too. */
  const back = useCallback(() => window.history.back(), []);

  /**
   * Drops this reading's entries before it closes, so Back from the next
   * screen leaves the page instead of walking through steps no longer shown.
   */
  const leave = useCallback(() => {
    const steps = stepOf(window.history.state, id);
    if (steps > 0) window.history.go(-steps);
  }, [id]);

  return { step, forward, back, leave };
}
