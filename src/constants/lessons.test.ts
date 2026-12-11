import { describe, expect, it } from "vitest";
import { ALL_LESSONS, LESSONS, PHASES, getLesson, phaseOf, type LessonText } from "./lessons";
import { LESSON_ACCESS, isLockedLesson } from "./lesson-access";
import { getCard } from "@/lib/cards";

const LANGUAGES = ["en", "es"] as const;

/** Every piece of text in a lesson, with a label for failure messages. */
function texts(label: string, lesson: LessonText): [string, string][] {
  return [
    [`${label} title`, lesson.title],
    [`${label} summary`, lesson.summary],
    ...lesson.sections.flatMap((section, s): [string, string][] => [
      [`${label} section ${s} heading`, section.heading],
      ...section.paragraphs.map((p, i): [string, string] => [`${label} section ${s} paragraph ${i}`, p]),
    ]),
    ...lesson.prompts.map((p, i): [string, string] => [`${label} prompt ${i}`, p]),
  ];
}

describe("lessons", () => {
  it("has unique kebab-case ids that can be looked up", () => {
    const ids = LESSONS.map((lesson) => lesson.id);
    expect(new Set(ids).size).toBe(ids.length);
    for (const id of ids) {
      expect(id).toMatch(/^[a-z0-9]+(-[a-z0-9]+)*$/);
      expect(getLesson(id)?.id).toBe(id);
    }
    expect(getLesson("no-such-lesson")).toBeUndefined();
  });

  it("has non-blank text, sections and prompts in both languages", () => {
    for (const lesson of LESSONS) {
      for (const language of LANGUAGES) {
        const content = lesson[language];
        expect(content.sections.length, `${lesson.id} ${language} sections`).toBeGreaterThan(0);
        expect(content.prompts.length, `${lesson.id} ${language} prompts`).toBeGreaterThan(0);
        for (const section of content.sections) {
          expect(section.paragraphs.length, `${lesson.id} ${language} ${section.heading}`).toBeGreaterThan(0);
        }
        for (const [label, value] of texts(`${lesson.id} ${language}`, content)) {
          expect(value.trim(), label).not.toBe("");
        }
      }
    }
  });

  it("has the same shape in English and Spanish", () => {
    for (const lesson of LESSONS) {
      expect(lesson.es.sections.length, lesson.id).toBe(lesson.en.sections.length);
      expect(lesson.es.prompts.length, lesson.id).toBe(lesson.en.prompts.length);
      lesson.en.sections.forEach((section, i) => {
        expect(lesson.es.sections[i].paragraphs.length, `${lesson.id} section ${i}`).toBe(section.paragraphs.length);
      });
    }
  });

  it("links only to cards in the deck, each once", () => {
    for (const lesson of LESSONS) {
      expect(new Set(lesson.cards).size, lesson.id).toBe(lesson.cards.length);
      for (const id of lesson.cards) expect(getCard(id), `${lesson.id}: ${id}`).toBeDefined();
    }
  });
});

describe("course", () => {
  it("puts every lesson in exactly one phase", () => {
    const inPhases = PHASES.flatMap((phase) => phase.lessons);
    expect(new Set(inPhases).size).toBe(inPhases.length);
    expect([...inPhases].sort()).toEqual(ALL_LESSONS.map((lesson) => lesson.id).sort());
    expect(LESSONS.map((lesson) => lesson.id)).toEqual(inPhases);
    for (const lesson of LESSONS) expect(phaseOf(lesson).lessons).toContain(lesson.id);
  });

  it("has phases with unique ids, lessons and text in both languages", () => {
    expect(new Set(PHASES.map((phase) => phase.id)).size).toBe(PHASES.length);
    for (const phase of PHASES) {
      expect(phase.lessons.length, phase.id).toBeGreaterThan(0);
      for (const language of LANGUAGES) {
        expect(phase[language].title.trim(), `${phase.id} ${language}`).not.toBe("");
        expect(phase[language].summary.trim(), `${phase.id} ${language}`).not.toBe("");
      }
    }
  });

  it("says who can open every lesson, and nothing else", () => {
    expect(Object.keys(LESSON_ACCESS).sort()).toEqual(LESSONS.map((lesson) => lesson.id).sort());
  });

  // A short part for everyone, the rest for signed-in readers: one phase is all open or all locked.
  it("opens the first phase to everyone and locks the rest, whole phases at a time", () => {
    const [first, ...rest] = PHASES;
    expect(first.lessons.every((id) => !isLockedLesson(id))).toBe(true);
    for (const phase of rest) expect(phase.lessons.every(isLockedLesson), phase.id).toBe(true);
  });
});
