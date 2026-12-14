"use client";

import { useCallback, useEffect, useRef, useState } from "react";

/** Key of the history state that holds a reading's step. */
const STEP_KEY = "readingStep";

type StepState = { id: string; step: number };

function savedStep(state: unknown): Partial<StepState> | undefined {
  if (typeof state !== "object" || state === null) return undefined;
  return (state as Record<string, unknown>)[STEP_KEY] as Partial<StepState> | undefined;
}

/** The step a history entry holds for the reading `id`: 0 (the opening) for any other entry. */
export function stepOf(state: unknown, id: string): number {
  const saved = savedStep(state);
  return saved?.id === id && typeof saved.step === "number" && saved.step > 0 ? saved.step : 0;
}

/**
 * How many entries to go back to drop the steps of a reading no longer shown
 * (#256): after a reload, or Back into a reading left by a link, the steps'
 * entries are still there, and Back would walk through them with nothing
 * changing on screen. 0 when the entry holds no step.
 */
export function staleSteps(state: unknown): number {
  const step = savedStep(state)?.step;
  return typeof step === "number" && Number.isInteger(step) && step > 0 ? step : 0;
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
 * earlier reading opens a new one at its opening. React state stays the
 * source of truth: a language switch adds an entry without the step, and the
 * page's Back then moves back a step without leaving that language.
 */
export function useStepHistory() {
  const [id] = useState(() => `${Date.now().toString(36)}-${Math.random().toString(36).slice(2)}`);
  const [step, setStep] = useState(0);
  const stepRef = useRef(0);
  // Set while the page's Back waits for the browser: a second tap before
  // popstate would go back twice, out of the reading.
  const goingBack = useRef(false);

  const show = useCallback((next: number) => {
    stepRef.current = next;
    setStep(next);
  }, []);

  useEffect(() => {
    const onPopState = (event: PopStateEvent) => {
      goingBack.current = false;
      show(stepOf(event.state, id));
    };
    window.addEventListener("popstate", onPopState);
    return () => window.removeEventListener("popstate", onPopState);
  }, [id, show]);

  /** One step forward, with its own history entry at the same URL. */
  const forward = useCallback(() => {
    if (goingBack.current) return;
    const next = stepRef.current + 1;
    window.history.pushState({ ...window.history.state, [STEP_KEY]: { id, step: next } }, "", window.location.href);
    show(next);
  }, [id, show]);

  /** One step back: the browser's Back when the entry is this step's, so the entry goes too. */
  const back = useCallback(() => {
    if (goingBack.current || stepRef.current === 0) return;
    if (stepOf(window.history.state, id) === stepRef.current) {
      goingBack.current = true;
      window.history.back();
    } else {
      // The entry isn't this step's (a language switch added one): going back
      // in the history would undo that instead.
      show(stepRef.current - 1);
    }
  }, [id, show]);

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
