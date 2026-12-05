import { test, expect } from "./fixtures";
import { faceDownCards, revealAllCards } from "./helpers";
import { expectNoA11yViolations } from "./axe";

/** axe-core checks for the guest pages and every step of a reading (#53), in both languages. */

const UI = {
  en: {
    withQuestion: /With a question/,
    menuTitle: "How would you like to begin?",
    questionPlaceholder: "What question do you want to sit with?",
    drawMyCards: "Draw My Cards",
    getReading: "Get My Reading",
    tryAgain: "Try Again",
    reflectDeeper: "Reflect deeper",
    resultTitle: "The Quiet Threshold",
    feedbackMessage: "What's on your mind?",
    send: "Send",
  },
  es: {
    withQuestion: /Con una pregunta/,
    menuTitle: "¿Cómo quieres empezar?",
    questionPlaceholder: "¿Qué pregunta quieres explorar?",
    drawMyCards: "Sacar mis Cartas",
    getReading: "Obtener mi Lectura",
    tryAgain: "Intentar de nuevo",
    reflectDeeper: "Reflexionar más profundo",
    resultTitle: "El Umbral Tranquilo",
    feedbackMessage: "¿Qué tienes en mente?",
    send: "Enviar",
  },
} as const;

for (const language of ["en", "es"] as const) {
  test.describe(`accessibility (${language})`, () => {
    test.use({ locale: language === "es" ? "es-ES" : "en-US" });
    const ui = UI[language];

    test("home, card library, card page, feedback and 404", async ({ page }) => {
      await page.goto("/");
      await expect(page.getByRole("heading", { level: 1, name: "Veyra" })).toBeVisible();
      await expectNoA11yViolations(page, "home");

      await page.goto("/the-tarot");
      await expect(page.locator('main a[href^="/the-tarot/"]')).toHaveCount(78);
      await expectNoA11yViolations(page, "card library");

      await page.goto("/the-tarot/the-magician");
      await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
      await expectNoA11yViolations(page, "card page");

      await page.goto("/feedback");
      await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
      await expectNoA11yViolations(page, "feedback");

      await page.route("**/api/feedback", (route) =>
        route.fulfill({ status: 200, contentType: "application/json", body: "{}" }),
      );
      await page.getByPlaceholder(ui.feedbackMessage).fill("A message for the accessibility check.");
      await page.getByRole("button", { name: ui.send }).click();
      await expect(page.getByPlaceholder(ui.feedbackMessage)).toHaveCount(0);
      await expectNoA11yViolations(page, "feedback sent");

      await page.goto("/no-such-page");
      await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
      await expectNoA11yViolations(page, "404");

      await page.goto("/the-tarot/no-such-card");
      await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
      await expectNoA11yViolations(page, "unknown card");

      // Signed out, the journal pages ask the visitor to sign in.
      for (const path of ["/journal", "/journal/00000000-0000-4000-8000-000000000000"]) {
        await page.goto(path);
        await expect(page.getByRole("main").getByRole("button")).toBeVisible();
        await expectNoA11yViolations(page, `${path} signed out`);
      }
    });

    test("every step of a reading", async ({ page, gemini }) => {
      test.slow();
      await page.goto("/reading");
      await expect(page.getByRole("heading", { name: ui.menuTitle })).toBeVisible();
      await expectNoA11yViolations(page, "reading menu");

      await page.getByRole("button", { name: ui.withQuestion }).click();
      await expect(page.getByPlaceholder(ui.questionPlaceholder)).toBeVisible();
      await expectNoA11yViolations(page, "own question");

      await page.getByPlaceholder(ui.questionPlaceholder).fill("What do I need to let go of?");
      await page.getByRole("button", { name: ui.drawMyCards }).click();
      await expect(faceDownCards(page)).toHaveCount(3);
      await expectNoA11yViolations(page, "card selection");

      await revealAllCards(page, 3);
      await expect(page.getByRole("button", { name: ui.getReading })).toBeVisible();
      await expectNoA11yViolations(page, "cards revealed");

      // Hold the first answer to check the loading step, then fail it once to
      // check the error step.
      let release!: () => void;
      const held = new Promise<void>((resolve) => { release = resolve; });
      await page.route(
        "**/api/reading",
        async (route) => {
          await held;
          await route.fulfill({ status: 500, contentType: "application/json", body: '{"error":"x"}' });
        },
        { times: 1 },
      );
      await page.getByRole("button", { name: ui.getReading }).click();
      await expect(page.getByRole("button", { name: ui.getReading })).toHaveCount(0);
      await expectNoA11yViolations(page, "loading");

      release();
      await expect(page.getByRole("button", { name: ui.tryAgain })).toBeVisible();
      await expectNoA11yViolations(page, "reading error");

      await page.getByRole("button", { name: ui.tryAgain }).click();
      await expect(page.getByRole("heading", { level: 1, name: ui.resultTitle })).toBeVisible();
      expect(gemini.readingRequests.length).toBeGreaterThan(0);
      await expectNoA11yViolations(page, "result");

      await page.getByText(ui.reflectDeeper).click();
      await expectNoA11yViolations(page, "result, long interpretations open");
    });
  });
}
