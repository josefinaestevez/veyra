import { test as base, expect, type Page, type Route } from "@playwright/test";

/**
 * Gemini is only called server-side, from /api/reading, so the tests fake it
 * by intercepting that route in the browser. Every test gets a working fake by
 * default, so no test can reach the real route (and the real model) by
 * accident.
 */

type Language = "en" | "es";

interface ReadingRequestBody {
  readingType?: "daily" | "reflection" | "big-picture" | "deeper";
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
    together: "Taken together, the cards trace a quiet shift.",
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
    together: "En conjunto, las cartas dibujan un cambio tranquilo.",
  },
} as const;

/** The fake reading's label for card `i`: the three named ones, then numbered. */
export function fakeLabel(language: Language, i: number): string {
  const { labels } = FAKE_READING[language];
  return labels[i] ?? `${labels[0]} ${i + 1}`;
}

/** Builds a response matching readingResponseSchema for the requested cards. */
export function fakeReading({ cardIds, language }: ReadingRequestBody) {
  const text = FAKE_READING[language === "es" ? "es" : "en"];
  return {
    title: text.title,
    summary: text.summary,
    position_labels: cardIds.map((_, i) => fakeLabel(language === "es" ? "es" : "en", i)),
    interpretations: cardIds.map((_, i) => ({ short: text.short(i), long: text.long(i) })),
    reflection_questions: [...text.questions],
    actions: [...text.actions],
    closing: text.closing,
    together: cardIds.length > 1 ? text.together : "",
  };
}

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
        { times: options?.times }
      );
    },
  };
}

export const test = base.extend<{ gemini: GeminiFake; pageErrors: Error[]; cspViolations: string[] }>({
  // Auto fixtures: every test gets the Gemini fake and fails on uncaught page
  // errors and on anything the Content-Security-Policy blocks.
  gemini: [async ({ page }, use) => use(await installGeminiFake(page)), { auto: true }],
  pageErrors: [
    async ({ context }, use) => {
      // Every page in the context, including tabs a test opens itself.
      const errors: Error[] = [];
      context.on("weberror", (webError) => errors.push(webError.error()));
      await use(errors);
      expect(errors, "uncaught errors in the page").toEqual([]);
    },
    { auto: true },
  ],
  cspViolations: [
    async ({ context }, use) => {
      const violations: string[] = [];
      await context.addInitScript(() => {
        document.addEventListener("securitypolicyviolation", (e) =>
          console.error(
            `CSP violation: ${e.violatedDirective} blocked ${e.blockedURI || "inline"} at ${e.sourceFile}:${e.lineNumber}:${e.columnNumber}`
          )
        );
      });
      context.on("console", (message) => {
        if (message.type() === "error" && /CSP violation|Content[- ]Security[- ]Policy/i.test(message.text())) {
          violations.push(message.text());
        }
      });
      await use(violations);
      expect(violations, "content blocked by the Content-Security-Policy").toEqual([]);
    },
    { auto: true },
  ],
});

export { expect };
