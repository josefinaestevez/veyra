import { LESSONS, getLesson } from "@/constants/lessons";

/** The error the progress routes send (with a 409) when a reader has marked as many lessons as the database allows. */
export const PROGRESS_FULL_ERROR = "progress_full";

/** Whether `id` is a lesson of the app. Progress is kept for these only. */
export function isLessonId(id: string): boolean {
  return getLesson(id) !== undefined;
}

/** The ids in `done` that are lessons of the app, in lesson order (a lesson that was removed doesn't count). */
export function doneLessonIds(done: Iterable<string>): string[] {
  const set = new Set(done);
  return LESSONS.filter((lesson) => set.has(lesson.id)).map((lesson) => lesson.id);
}
