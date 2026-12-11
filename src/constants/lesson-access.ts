/**
 * Who can open each lesson of the course: `open` for everyone, `account` for
 * signed-in readers only. Kept apart from the lessons so the proxy, which
 * checks it on every lesson page, doesn't bundle their text. Every lesson is
 * listed (lessons.test.ts checks), so a new lesson needs a line here.
 */
export const LESSON_ACCESS: Record<string, "open" | "account"> = {
  // Phase 1: first steps.
  "what-tarot-is": "open",
  "reading-one-card": "open",
  "reading-three-cards": "open",
  // Phase 2: the Major Arcana.
  "the-major-arcana-journey": "account",
  "major-arcana-building-a-self": "account",
  "major-arcana-turning-inward": "account",
  "major-arcana-letting-go": "account",
  // Phase 3: the Minor Arcana.
  "the-four-suits": "account",
  "the-suit-of-wands": "account",
  "the-suit-of-cups": "account",
  "the-suit-of-swords": "account",
  "the-suit-of-pentacles": "account",
  "the-court-cards": "account",
  // Phase 4: your own practice.
  "choosing-a-reading": "account",
  "asking-a-good-question": "account",
  "reading-for-patterns": "account",
  "reading-the-horseshoe": "account",
  "hard-cards-and-practice": "account",
};

/** Whether only signed-in readers can open the lesson. Unknown ids are not locked, so they reach the 404. */
export function isLockedLesson(id: string): boolean {
  return Object.hasOwn(LESSON_ACCESS, id) && LESSON_ACCESS[id] === "account";
}
