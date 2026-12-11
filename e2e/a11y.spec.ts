import { LESSONS, getLesson } from "@/constants/lessons";
import { test, expect } from "./fixtures";
import { faceDownCards, reflectionButton } from "./helpers";
import { expectNoA11yViolations } from "./axe";

/** axe-core checks for the guest pages and every step of a reading (#53), in both languages. */

const UI = {
  en: {
    menuTitle: "What would you like to explore?",
    question: /If something is on your mind/,
    drawMyCards: "Draw my cards",
    getReading: "Get my reading",
    begin: "Begin",
    turnOver: "Turn over",
    nextCard: "Next card",
    toTogether: "See them together",
    together: "The cards together",
    wholeReading: "See the whole reading",
    tryAgain: "Try again",
    reflectDeeper: "Reflect deeper",
    resultTitle: "The Quiet Threshold",
    privacyTitle: "Privacy",
    feedbackMessage: "What's on your mind?",
    send: "Send",
    signIn: "Sign in",
    signInTab: "Sign in",
    signUpTab: "Sign up",
    signInTitle: "Welcome back",
    forgotPassword: "Forgot password?",
    resetTitle: "Reset your password",
    linkExpired: "This link is invalid or has expired",
    requestNewLink: "Send a new link",
  },
  es: {
    menuTitle: "¿Qué te gustaría explorar?",
    question: /Si algo te ronda la cabeza/,
    drawMyCards: "Sacar mis cartas",
    getReading: "Obtener mi lectura",
    begin: "Comenzar",
    turnOver: "Dar la vuelta",
    nextCard: "Siguiente carta",
    toTogether: "Verlas en conjunto",
    together: "Las cartas en conjunto",
    wholeReading: "Ver la lectura completa",
    tryAgain: "Intentar de nuevo",
    reflectDeeper: "Reflexionar con más profundidad",
    resultTitle: "El Umbral Tranquilo",
    privacyTitle: "Privacidad",
    feedbackMessage: "¿Qué tienes en mente?",
    send: "Enviar",
    signIn: "Iniciar sesión",
    signInTab: "Iniciar sesión",
    signUpTab: "Crear cuenta",
    signInTitle: "Hola de nuevo",
    forgotPassword: "¿Has olvidado tu contraseña?",
    resetTitle: "Restablece tu contraseña",
    linkExpired: "Este enlace no es válido o ha caducado",
    requestNewLink: "Pedir un enlace nuevo",
  },
} as const;

for (const language of ["en", "es"] as const) {
  test.describe(`accessibility (${language})`, () => {
    test.use({ locale: language === "es" ? "es-ES" : "en-US" });
    const ui = UI[language];
    // Spanish pages live under /es.
    const url = (path: string) => (language === "es" ? `/es${path === "/" ? "" : path}` : path);

    test("home, card library, card page, feedback, privacy and 404", async ({ page }) => {
      await page.goto(url("/"));
      await expect(page.getByRole("heading", { level: 1, name: "Veyra" })).toBeVisible();
      await expectNoA11yViolations(page, "home");

      await page.goto(url("/learn"));
      await expect(page.locator(`main a[href^="${url("/learn/")}"]`)).toHaveCount(LESSONS.length);
      await expectNoA11yViolations(page, "lessons");

      // An open lesson: the others send signed-out visitors to the sign-in page.
      const lesson = getLesson("reading-three-cards")!;
      await page.goto(url(`/learn/${lesson.id}`));
      await expect(page.getByRole("heading", { level: 1, name: lesson[language].title })).toBeVisible();
      await expectNoA11yViolations(page, "lesson");

      await page.goto(url("/learn/no-such-lesson"));
      await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
      await expectNoA11yViolations(page, "unknown lesson");

      await page.goto(url("/cards"));
      await expect(page.locator(`main a[href^="${url("/cards/")}"]`)).toHaveCount(78);
      await expectNoA11yViolations(page, "card library");

      await page.goto(url("/cards/the-magician"));
      await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
      await expectNoA11yViolations(page, "card page");

      await page.goto(url("/feedback"));
      await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
      await expectNoA11yViolations(page, "feedback");

      await page.route("**/api/feedback", (route) =>
        route.fulfill({ status: 200, contentType: "application/json", body: "{}" })
      );
      await page.getByPlaceholder(ui.feedbackMessage).fill("A message for the accessibility check.");
      await page.getByRole("button", { name: ui.send }).click();
      await expect(page.getByPlaceholder(ui.feedbackMessage)).toHaveCount(0);
      await expectNoA11yViolations(page, "feedback sent");

      await page.goto(url("/privacy"));
      await expect(page.getByRole("heading", { level: 1, name: ui.privacyTitle })).toBeVisible();
      await expectNoA11yViolations(page, "privacy");

      await page.goto(url("/no-such-page"));
      await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
      await expectNoA11yViolations(page, "404");

      await page.goto(url("/cards/no-such-card"));
      await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
      await expectNoA11yViolations(page, "unknown card");

      // Signed out, the journal sends the visitor to the sign-in page (#211).
      await page.goto(url("/journal"));
      await expect(page.getByRole("heading", { level: 1, name: ui.signInTitle })).toBeVisible();
      await expectNoA11yViolations(page, "sign-in page");
      await page.getByRole("main").getByRole("tab", { name: ui.signUpTab, exact: true }).click();
      await expectNoA11yViolations(page, "sign-in page, sign-up tab");
    });

    test("the password reset view of the sign-in window and the reset page", async ({ page }) => {
      await page.goto(url("/cards"));
      await page.getByRole("banner").getByRole("button", { name: ui.signIn, exact: true }).click();
      const dialog = page.getByRole("dialog");
      await dialog.getByRole("tab", { name: ui.signInTab, exact: true }).click();
      await dialog.getByRole("button", { name: ui.forgotPassword }).click();
      await expect(dialog.getByRole("heading", { name: ui.resetTitle })).toBeVisible();
      await expect(dialog.getByRole("textbox")).toBeFocused();
      await expectNoA11yViolations(page, "sign-in window, reset view");

      // Signed out, the reset page says the link is invalid or expired.
      await page.goto(url("/auth/reset-password"));
      await expect(page.getByRole("heading", { level: 1, name: ui.linkExpired })).toBeVisible();
      await expectNoA11yViolations(page, "reset page, signed out");

      // Its button opens the window straight in the reset view.
      await page.getByRole("button", { name: ui.requestNewLink }).click();
      await expect(dialog.getByRole("heading", { name: ui.resetTitle })).toBeVisible();
      await expectNoA11yViolations(page, "reset page, window open");
    });

    test("every step of a reading", async ({ page, gemini }) => {
      test.slow();
      await page.goto(url("/reading"));
      await expect(page.getByRole("heading", { name: ui.menuTitle })).toBeVisible();
      await expectNoA11yViolations(page, "reading menu");

      await reflectionButton(page).click();
      await expect(page.getByLabel(ui.question)).toBeVisible();
      await expectNoA11yViolations(page, "optional question");

      // Hold the first answer to check the opening while the reading is
      // written, then fail it once to check the error step.
      let release!: () => void;
      const held = new Promise<void>((resolve) => {
        release = resolve;
      });
      await page.route(
        "**/api/reading",
        async (route) => {
          await held;
          await route.fulfill({ status: 500, contentType: "application/json", body: '{"error":"x"}' });
        },
        { times: 1 }
      );
      await page.getByLabel(ui.question).fill("What do I need to let go of?");
      await page.getByRole("button", { name: ui.drawMyCards }).click();
      await expect(page.getByRole("button", { name: ui.begin })).toBeDisabled();
      await expectNoA11yViolations(page, "opening, loading");

      release();
      await expect(page.getByRole("button", { name: ui.tryAgain })).toBeVisible();
      await expectNoA11yViolations(page, "reading error");

      await page.getByRole("button", { name: ui.tryAgain }).click();
      await expect(page.getByRole("heading", { level: 1, name: ui.resultTitle })).toBeVisible();
      expect(gemini.readingRequests.length).toBeGreaterThan(0);
      await expectNoA11yViolations(page, "opening, ready");

      await page.getByRole("button", { name: ui.begin }).click();
      await expect(faceDownCards(page)).toHaveCount(1);
      await expectNoA11yViolations(page, "card step, face down");
      await page.getByRole("button", { name: ui.turnOver }).click();
      await expect(faceDownCards(page)).toHaveCount(0);
      await expectNoA11yViolations(page, "card step, turned over");

      for (const next of [ui.nextCard, ui.turnOver, ui.nextCard, ui.turnOver, ui.toTogether]) {
        await page.getByRole("button", { name: next }).click();
      }
      await expect(page.getByRole("heading", { level: 1, name: ui.together })).toBeVisible();
      await expectNoA11yViolations(page, "the cards together");

      await page.getByRole("button", { name: ui.wholeReading }).click();
      await expect(page.getByRole("heading", { level: 1, name: ui.resultTitle })).toBeVisible();
      await expectNoA11yViolations(page, "whole reading");

      await page.getByText(ui.reflectDeeper).click();
      await expectNoA11yViolations(page, "result, long interpretations open");
    });

    test("a daily card, turned over before it is read", async ({ page }) => {
      await page.goto(url("/reading"));
      await page.getByRole("button", { name: language === "es" ? /^Carta del día/ : /^Daily card/ }).click();
      await expect(faceDownCards(page)).toHaveCount(1);
      await expectNoA11yViolations(page, "card selection");

      await faceDownCards(page).click();
      await expect(page.getByRole("button", { name: ui.getReading })).toBeVisible();
      await expectNoA11yViolations(page, "card revealed");
    });
  });
}
