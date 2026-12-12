/**
 * The weekly practice rhythm (#223): in how many of the last few weeks the
 * reader marked a lesson as done or saved a reading. Weeks, not daily streaks,
 * and only ever a count of the weeks with practice, so missing one never reads
 * as a loss (docs/voice.md: "no flattery, no pressure").
 */

/** How many weeks the rhythm looks back over, this week included. */
export const RHYTHM_WEEKS = 4;

/**
 * How far back GET /api/practice looks, in days. The server doesn't know the
 * reader's time zone, so it sends a little more than four weeks and the
 * browser sorts the times into the reader's own weeks.
 */
export const RHYTHM_LOOKBACK_DAYS = RHYTHM_WEEKS * 7 + 7;

/** The most times the route sends from each table: enough for any real practice, bounded for any account. */
export const RHYTHM_MAX_TIMES = 500;

/** Midnight at the start of the week (Monday) that `date` falls in, in the local time zone. */
export function startOfWeek(date: Date): Date {
  const start = new Date(date.getFullYear(), date.getMonth(), date.getDate());
  const sinceMonday = (start.getDay() + 6) % 7;
  start.setDate(start.getDate() - sinceMonday);
  return start;
}

/**
 * In how many of the last `weeks` weeks (Monday to Sunday, local time, this
 * week included) at least one of `times` falls. Times that can't be read are
 * ignored. A time a little in the future (a server clock ahead of the
 * browser's) counts for this week.
 */
export function practicedWeeks(times: readonly string[], now: Date, weeks: number = RHYTHM_WEEKS): number {
  const thisWeek = startOfWeek(now);
  const firstWeek = new Date(thisWeek);
  firstWeek.setDate(firstWeek.getDate() - (weeks - 1) * 7);

  const seen = new Set<number>();
  for (const time of times) {
    const date = new Date(time);
    if (Number.isNaN(date.getTime()) || date < firstWeek) continue;
    seen.add(Math.min(startOfWeek(date).getTime(), thisWeek.getTime()));
  }
  return seen.size;
}
