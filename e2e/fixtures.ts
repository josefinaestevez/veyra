import { test as base, expect, type Page, type Route } from "@playwright/test";

/**
 * Gemini is only called server-side, from /api/reading and
 * /api/suggest-questions, so the tests fake it by intercepting those routes in
 * the browser. Every test gets working fakes by default, so no test can reach
 * the real routes (and the real model) by accident.
 */

type Language = "en" | "es";

interface ReadingRequestBody {
  cardIds: string[];
  language: Language;
  intention: string | null;
}

/** Text the fake reading uses, so tests can assert what is displayed. */
export const FAKE_READING = {
  en: {
    title: "The Quiet Threshold",
    summary: "A fake summary for the end-to-end tests.",
    labels: ["The Root", "The Tension", "The Invitation"],
    short: (i: number) => `Short reflection for card ${i + 1}.`,
    long: (i: number) => `Long reflection for card ${i + 1}.`,
    questions: ["What are you holding on to?", "What would ease look like?", "Who could you ask for help?"],
    actions: ["Take a slow walk.", "Write one honest line.", "Rest without guilt."],
    closing: "You already know more than you think.",
  },
  es: {
    title: "El Umbral Tranquilo",
    summary: "Un resumen falso para las pruebas de extremo a extremo.",
    labels: ["La Raíz", "La Tensión", "La Invitación"],
    short: (i: number) => `Reflexión breve para la carta ${i + 1}.`,
    long: (i: number) => `Reflexión larga para la carta ${i + 1}.`,
    questions: ["¿A qué te estás aferrando?", "¿Cómo se vería la calma?", "¿A quién podrías pedir ayuda?"],
    actions: ["Da un paseo lento.", "Escribe una línea honesta.", "Descansa sin culpa."],
    closing: "Ya sabes más de lo que crees.",
  },
} as const;

/** Builds a response matching readingResponseSchema for the requested cards. */
export function fakeReading({ cardIds, language }: ReadingRequestBody) {
  const text = FAKE_READING[language === "es" ? "es" : "en"];
  return {
    title: text.title,
    summary: text.summary,
    position_labels: cardIds.map((_, i) => text.labels[i]),
    interpretations: cardIds.map((_, i) => ({ short: text.short(i), long: text.long(i) })),
    reflection_questions: [...text.questions],
    actions: [...text.actions],
    closing: text.closing,
  };
}

export const FAKE_SUGGESTIONS = [
  "What is asking for my attention?",
  "What am I ready to let go of?",
  "Where do I feel most like myself?",
];

export interface GeminiFake {
  /** Bodies the page sent to /api/reading, in order. */
  readingRequests: ReadingRequestBody[];
  /**
   * Makes /api/reading answer with this status and JSON body from now on, or
   * only for the next `times` requests (then the working fake answers again).
   */
  failReading(status: number, body: unknown, options?: { times?: number }): Promise<void>;
}

async function fulfillJson(route: Route, status: number, body: unknown) {
  await route.fulfill({ status, contentType: "application/json", body: JSON.stringify(body) });
}

async function installGeminiFake(page: Page): Promise<GeminiFake> {
  const readingRequests: ReadingRequestBody[] = [];

  await page.route("**/api/reading", async (route) => {
    const body = route.request().postDataJSON() as ReadingRequestBody;
    readingRequests.push(body);
    await fulfillJson(route, 200, fakeReading(body));
  });

  await page.route("**/api/suggest-questions", (route) =>
    fulfillJson(route, 200, { questions: FAKE_SUGGESTIONS }),
  );

  return {
    readingRequests,
    async failReading(status, body, options) {
      // Routes added later take precedence over the default fake.
      await page.route(
        "**/api/reading",
        async (route) => {
          readingRequests.push(route.request().postDataJSON() as ReadingRequestBody);
          await fulfillJson(route, status, body);
        },
        { times: options?.times },
      );
    },
  };
}

export const test = base.extend<{ gemini: GeminiFake; pageErrors: Error[] }>({
  // Auto fixtures: every test gets the Gemini fake and fails on uncaught page errors.
  gemini: [async ({ page }, use) => use(await installGeminiFake(page)), { auto: true }],
  pageErrors: [
    async ({ page }, use) => {
      const errors: Error[] = [];
      page.on("pageerror", (error) => errors.push(error));
      await use(errors);
      expect(errors, "uncaught errors in the page").toEqual([]);
    },
    { auto: true },
  ],
});

export { expect };
