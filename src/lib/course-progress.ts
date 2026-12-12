/**
 * Where a reader is in the course, from the lessons they've marked as done
 * (#223). Takes lesson ids rather than the lessons themselves, so the browser
 * can use it without loading every lesson's text.
 */

/** Whether every lesson in `lessonIds` (a phase's, or the whole course's) is done. */
export function allDone(lessonIds: readonly string[], done: ReadonlySet<string>): boolean {
  return lessonIds.length > 0 && lessonIds.every((id) => done.has(id));
}

/**
 * The lesson to suggest next: the first one in course order (`lessonIds`) that
 * isn't done, looking after `afterId` first (the lesson the reader is on) and
 * then from the start. Undefined once every lesson is done.
 */
export function nextLessonId(
  lessonIds: readonly string[],
  done: ReadonlySet<string>,
  afterId?: string
): string | undefined {
  const start = afterId === undefined ? 0 : lessonIds.indexOf(afterId) + 1;
  return [...lessonIds.slice(start), ...lessonIds.slice(0, start)].find((id) => id !== afterId && !done.has(id));
}
