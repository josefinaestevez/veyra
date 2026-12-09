import { describe, expect, it } from "vitest";
import { LESSONS, getLesson, type LessonText } from "./lessons";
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
      expect(id).toMatch(/^[a-z]+(-[a-z]+)*$/);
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

  it("follows the voice guide's rules for Spanish and for tone", () => {
    for (const lesson of LESSONS) {
      for (const [label, value] of texts(`${lesson.id} es`, lesson.es)) {
        // Tú, never vos or usted; Spain Spanish, not Latin American.
        expect(value, label).not.toMatch(/\b(vos|usted|ustedes|sos|tenés|podés)\b/i);
        expect(value, label).not.toMatch(/\b(ingresa|agrega|ingresar|agregar)\b/i);
      }
      for (const language of LANGUAGES) {
        for (const [label, value] of texts(`${lesson.id} ${language}`, lesson[language])) {
          expect(value, label).not.toContain("!");
        }
      }
    }
  });
});
