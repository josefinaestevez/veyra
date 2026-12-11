"use client";

import { Button } from "@josefinaestevez/ui";
import { useAuth } from "@/contexts/AuthContext";
import { useLanguage } from "@/contexts/LanguageContext";
import { useLessonProgress } from "@/components/lessons/LessonProgressProvider";
import { phaseProgressLabel, progressLabel } from "@/lib/translations";
import { getSupabaseConfig } from "@/lib/supabase/config";

/** The "Sign in to save your progress" line with its button, for readers who are signed out. */
function SignInToSave() {
  const { t } = useLanguage();
  const { openAuthModal } = useAuth();
  return (
    <p className="font-sans text-arcana-muted text-sm">
      {t.lessons.signInToSave}{" "}
      <button
        type="button"
        onClick={() => openAuthModal()}
        className="rounded-sm text-arcana-accent underline underline-offset-4 hover:text-arcana-mist transition-colors focus-ring"
      >
        {t.header.signIn}
      </button>
    </p>
  );
}

/** Progress could not be loaded: says so, with a way to ask again. */
function LoadError() {
  const { t } = useLanguage();
  const { reload } = useLessonProgress();
  return (
    <p role="alert" className="font-sans text-arcana-muted text-sm">
      {t.lessons.loadError}{" "}
      <button
        type="button"
        onClick={reload}
        className="rounded-sm text-arcana-accent underline underline-offset-4 hover:text-arcana-mist transition-colors focus-ring"
      >
        {t.lessons.retry}
      </button>
    </p>
  );
}

/** Above the lesson list: how many lessons are done, or an invitation to sign in to keep track. */
export function ProgressSummary({ lessonIds }: { lessonIds: string[] }) {
  const { t } = useLanguage();
  const { status, done } = useLessonProgress();
  const { isLoadingAuth } = useAuth();

  if (status === "signed-out") return isLoadingAuth ? null : <SignInToSave />;
  if (status === "loading") return null;
  if (status === "error") return <LoadError />;
  const count = lessonIds.filter((id) => done.has(id)).length;
  return (
    <p role="status" className="font-sans text-arcana-muted text-sm">
      {progressLabel(t, count, lessonIds.length)}
    </p>
  );
}

/** A check on a lesson in the list, when the reader has done it. */
export function LessonDoneMark({ lessonId }: { lessonId: string }) {
  const { t } = useLanguage();
  const { done } = useLessonProgress();
  if (!done.has(lessonId)) return null;
  return (
    <span className="font-sans text-arcana-accent text-[10px] uppercase tracking-widest">
      <span aria-hidden="true">✓ </span>
      {t.lessons.done}
    </span>
  );
}

/** At the end of a lesson: marks it as done and back, or asks signed-out readers to sign in. */
export function MarkDone({ lessonId }: { lessonId: string }) {
  const { t } = useLanguage();
  const { isLoadingAuth } = useAuth();
  const { status, done, saving, saveFailedFor, toggle } = useLessonProgress();

  if (status === "signed-out") return isLoadingAuth ? null : <SignInToSave />;
  if (status === "loading") return null;
  if (status === "error") return <LoadError />;

  const isDone = done.has(lessonId);
  return (
    <div className="space-y-2">
      {/* A toggle with one name: the pressed state, the ✓ and the style say whether the lesson is done. */}
      <Button
        variant={isDone ? "ghost" : "primary"}
        aria-pressed={isDone}
        isLoading={saving.has(lessonId)}
        onClick={() => void toggle(lessonId)}
      >
        {isDone && <span aria-hidden="true">✓ </span>}
        {t.lessons.markDone}
      </Button>
      {saveFailedFor === lessonId && (
        <p role="alert" className="font-sans text-arcana-danger text-xs">
          {t.lessons.saveError}
        </p>
      )}
    </div>
  );
}

/** Next to a phase's title: how many of its lessons are done, once progress has loaded. */
export function PhaseProgress({ lessonIds }: { lessonIds: string[] }) {
  const { t } = useLanguage();
  const { status, done } = useLessonProgress();
  if (status !== "ready") return null;
  const count = lessonIds.filter((id) => done.has(id)).length;
  return <span className="font-sans text-arcana-muted text-xs">{phaseProgressLabel(t, count, lessonIds.length)}</span>;
}

/**
 * On a lesson for signed-in readers in the list, while the reader is signed
 * out: opening it goes through the sign-in page (lib/private-pages).
 */
export function SignInToOpenMark() {
  const { t } = useLanguage();
  const { isLoadingAuth } = useAuth();
  const { status } = useLessonProgress();
  // Without Supabase nobody can sign in, and the lesson page says it can't check.
  if (status !== "signed-out" || isLoadingAuth || !getSupabaseConfig()) return null;
  return (
    <span className="font-sans text-arcana-muted text-[10px] uppercase tracking-widest">{t.lessons.signInToOpen}</span>
  );
}
