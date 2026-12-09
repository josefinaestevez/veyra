"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { useAuth } from "@/contexts/AuthContext";

/** `signed-out`: nothing is saved; `loading`: asking for the reader's progress; `error`: the request failed. */
export type ProgressStatus = "signed-out" | "loading" | "ready" | "error";

interface LessonProgress {
  status: ProgressStatus;
  /** Ids of the lessons the reader has marked as done. */
  done: ReadonlySet<string>;
  /** Ids with a request in flight, so a double press can't send two. */
  saving: ReadonlySet<string>;
  /** The lesson whose last change could not be saved (and was undone on screen), if any. */
  saveFailedFor: string | null;
  /** Marks the lesson as done, or as not done if it is. */
  toggle: (lessonId: string) => Promise<void>;
  /** Asks for the progress again, after it failed to load. */
  reload: () => void;
}

const LessonProgressContext = createContext<LessonProgress | null>(null);

interface Loaded {
  done: string[];
  failed: boolean;
}

/**
 * The signed-in reader's lesson progress, loaded once for every page under it
 * (GET /api/lesson-progress) and changed with PUT and DELETE on
 * /api/lesson-progress/[lesson]. A change shows at once and is undone if the
 * request fails. The state is keyed by the reader, so signing out or in as
 * someone else starts from nothing.
 */
export function LessonProgressProvider({ children }: { children: ReactNode }) {
  const { user } = useAuth();
  const userId = user?.id ?? null;
  return (
    <ReaderProgress key={userId ?? "signed-out"} userId={userId}>
      {children}
    </ReaderProgress>
  );
}

function ReaderProgress({ userId, children }: { userId: string | null; children: ReactNode }) {
  const { expireSession } = useAuth();
  const [loaded, setLoaded] = useState<Loaded | null>(null);
  const [attempt, setAttempt] = useState(0);
  const [saving, setSaving] = useState<string[]>([]);
  const [saveFailedFor, setSaveFailedFor] = useState<string | null>(null);
  // Whether this reader's state is still on screen: a late answer must not sign out whoever signed in since.
  const alive = useRef(true);
  useEffect(() => {
    alive.current = true;
    return () => {
      alive.current = false;
    };
  }, []);

  useEffect(() => {
    if (!userId) return;
    let cancelled = false;
    fetch("/api/lesson-progress")
      .then(async (response) => {
        // The server no longer accepts the session: show the reader as signed out.
        if (response.status === 401 && !cancelled) void expireSession();
        if (!response.ok) throw new Error(`Loading progress failed: ${response.status}`);
        const { done } = (await response.json()) as { done: string[] };
        if (!cancelled) setLoaded({ done, failed: false });
      })
      .catch(() => {
        if (!cancelled) setLoaded({ done: [], failed: true });
      });
    return () => {
      cancelled = true;
    };
  }, [userId, expireSession, attempt]);

  const status: ProgressStatus = !userId ? "signed-out" : !loaded ? "loading" : loaded.failed ? "error" : "ready";
  const done = useMemo(() => new Set(loaded?.done ?? []), [loaded]);

  const reload = useCallback(() => {
    setLoaded(null);
    setAttempt((count) => count + 1);
  }, []);

  const toggle = useCallback(
    async (lessonId: string) => {
      if (!userId || status !== "ready" || saving.includes(lessonId)) return;
      const wasDone = done.has(lessonId);
      const change = (marked: boolean) =>
        setLoaded((previous) =>
          previous
            ? {
                ...previous,
                done: marked
                  ? [...previous.done.filter((id) => id !== lessonId), lessonId]
                  : previous.done.filter((id) => id !== lessonId),
              }
            : previous
        );

      setSaveFailedFor(null);
      setSaving((ids) => [...ids, lessonId]);
      change(!wasDone);
      try {
        const response = await fetch(`/api/lesson-progress/${lessonId}`, { method: wasDone ? "DELETE" : "PUT" });
        if (response.status === 401 && alive.current) void expireSession();
        if (!response.ok) throw new Error(`Saving progress failed: ${response.status}`);
      } catch {
        change(wasDone);
        setSaveFailedFor(lessonId);
      } finally {
        setSaving((ids) => ids.filter((id) => id !== lessonId));
      }
    },
    [userId, status, saving, done, expireSession]
  );

  const value = useMemo<LessonProgress>(
    () => ({ status, done, saving: new Set(saving), saveFailedFor, toggle, reload }),
    [status, done, saving, saveFailedFor, toggle, reload]
  );

  return <LessonProgressContext.Provider value={value}>{children}</LessonProgressContext.Provider>;
}

export function useLessonProgress(): LessonProgress {
  const value = useContext(LessonProgressContext);
  if (!value) throw new Error("useLessonProgress must be used inside LessonProgressProvider");
  return value;
}
