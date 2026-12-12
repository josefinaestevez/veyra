"use client";

import { useState } from "react";
import { Button } from "@josefinaestevez/ui";
import { LocalizedLink as Link } from "@/components/ui/LocalizedLink";
import { useAuth } from "@/contexts/AuthContext";
import { useLanguage } from "@/contexts/LanguageContext";
import { useLessonProgress } from "@/components/lessons/LessonProgressProvider";
import { allDone, nextLessonId } from "@/lib/course-progress";
import { phaseProgressLabel, progressLabel } from "@/lib/translations";
import { getSupabaseConfig } from "@/lib/supabase/config";

/** A lesson of the course as the progress views need it: its id and its title in the page's language. */
export interface CourseLesson {
  id: string;
  title: string;
}

/** A phase as the end of a lesson needs it: its title and its lessons' ids. */
export interface CoursePhase {
  title: string;
  lessonIds: string[];
}

/** The brand star (✦) before a finished phase or course; the words carry the meaning. */
function Star() {
  return <span aria-hidden="true">✦ </span>;
}

/** "Continue with …", a link to the first lesson in course order that isn't done (after `afterId`, if given). */
function NextLessonLink({ course, afterId }: { course: CourseLesson[]; afterId?: string }) {
  const { t } = useLanguage();
  const { done } = useLessonProgress();
  const nextId = nextLessonId(
    course.map((lesson) => lesson.id),
    done,
    afterId
  );
  const next = course.find((lesson) => lesson.id === nextId);
  if (!next) return null;
  return (
    <p className="font-sans text-sm">
      <Link
        href={`/learn/${next.id}`}
        className="rounded-sm text-arcana-accent underline underline-offset-4 hover:text-arcana-mist transition-colors focus-ring"
      >
        {t.lessons.nextLesson.replaceAll("{lesson}", next.title)}
      </Link>
    </p>
  );
}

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

/**
 * Above the lesson list: how many lessons are done and a link to the next one,
 * or that the course is finished, or an invitation to sign in to keep track.
 */
export function ProgressSummary({ course }: { course: CourseLesson[] }) {
  const { t } = useLanguage();
  const { status, done } = useLessonProgress();
  const { isLoadingAuth } = useAuth();

  if (status === "signed-out") return isLoadingAuth ? null : <SignInToSave />;
  if (status === "loading") return null;
  if (status === "error") return <LoadError />;
  const lessonIds = course.map((lesson) => lesson.id);
  if (allDone(lessonIds, done)) {
    return (
      <p role="status" className="font-sans text-arcana-accent text-sm">
        <Star />
        {t.lessons.courseFinished}
      </p>
    );
  }
  const count = lessonIds.filter((id) => done.has(id)).length;
  return (
    <div className="space-y-2">
      <p role="status" className="font-sans text-arcana-muted text-sm">
        {progressLabel(t, count, lessonIds.length)}
      </p>
      {count > 0 && <NextLessonLink course={course} />}
    </div>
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

/**
 * At the end of a lesson: marks it as done and back, or asks signed-out
 * readers to sign in. Once it's done, links to the next lesson not done yet,
 * and says so when marking it finished the lesson's phase or the course.
 */
export function MarkDone({
  lessonId,
  phase,
  course,
}: {
  lessonId: string;
  phase: CoursePhase;
  course: CourseLesson[];
}) {
  const { t } = useLanguage();
  const { status, done, saving, saveFailedFor, toggle } = useLessonProgress();
  const phaseDone = status === "ready" && allDone(phase.lessonIds, done);
  const courseDone =
    status === "ready" &&
    allDone(
      course.map((lesson) => lesson.id),
      done
    );
  // Whether the phase was already finished when this reader's progress loaded:
  // the note is for the moment the reader finishes it here, not for every later
  // visit. Kept per reader, since this view stays mounted across a sign-out and
  // sign-in on the same page while the provider starts over.
  const { user, isLoadingAuth } = useAuth();
  const userId = user?.id ?? null;
  const [onLoad, setOnLoad] = useState<{ userId: string | null; phaseDone: boolean } | null>(null);
  if (status === "ready" && onLoad?.userId !== userId) setOnLoad({ userId, phaseDone });
  const phaseDoneOnLoad = onLoad?.userId === userId ? onLoad.phaseDone : null;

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
      <p role="status" className="font-sans text-arcana-accent text-sm empty:hidden">
        {phaseDone && phaseDoneOnLoad === false && (
          <>
            <Star />
            {courseDone ? t.lessons.courseFinished : t.lessons.phaseFinishedNote.replaceAll("{phase}", phase.title)}
          </>
        )}
      </p>
      {isDone && <NextLessonLink course={course} afterId={lessonId} />}
    </div>
  );
}

/** Next to a phase's title: how many of its lessons are done, once progress has loaded. */
export function PhaseProgress({ lessonIds }: { lessonIds: string[] }) {
  const { t } = useLanguage();
  const { status, done } = useLessonProgress();
  if (status !== "ready") return null;
  if (allDone(lessonIds, done)) {
    return (
      <span className="font-sans text-arcana-accent text-xs">
        <Star />
        {t.lessons.phaseFinished}
      </span>
    );
  }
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
