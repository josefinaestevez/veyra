import type { Page } from "@playwright/test";
import { getCard } from "@/lib/cards";
import { test, expect, FAKE_READING, type GeminiFake } from "./fixtures";
import { revealAllCards, switchLanguage } from "./helpers";

const UI = {
  en: {
    cta: "Start your reading",
    menuTitle: "How would you like to begin?",
    withQuestion: /With a question/,
    openReading: /Open reading/,
    questionPlaceholder: "What question do you want to sit with?",
    drawMyCards: "Draw My Cards",
    getReading: "Get My Reading",
    reflectDeeper: "Reflect deeper",
    reflectionTitle: "Questions to reflect on",
    actionsTitle: "Possible next steps",
    newReading: "Start a New Reading",
    error: "Something went wrong while fetching your reading.",
    busy: /Veyra is resting for a moment/,
    tryAgain: "Try Again",
  },
  es: {
    cta: "Iniciar lectura",
    menuTitle: "¿Cómo querés empezar?",
    withQuestion: /Con una pregunta/,
    openReading: /Lectura abierta/,
    questionPlaceholder: "¿Qué pregunta quieres explorar?",
    drawMyCards: "Sacar mis Cartas",
    getReading: "Obtener mi Lectura",
    reflectDeeper: "Reflexionar más profundo",
    reflectionTitle: "Preguntas para reflexionar",
    actionsTitle: "Posibles próximos pasos",
    newReading: "Comenzar una Nueva Lectura",
    error: "Algo salió mal al obtener tu lectura.",
    busy: /Veyra está descansando un momento/,
    tryAgain: "Intentar de nuevo",
  },
} as const;

type Language = keyof typeof UI;

/** Home → reading page → intention menu. */
async function startReading(page: Page, language: Language) {
  await page.goto("/");
  if (language === "es") await switchLanguage(page, "es");
  await page.getByRole("link", { name: UI[language].cta }).click();
  await expect(page).toHaveURL(/\/reading$/);
  await expect(page.getByRole("heading", { name: UI[language].menuTitle })).toBeVisible();
}

async function askOwnQuestion(page: Page, language: Language, question: string) {
  const ui = UI[language];
  await page.getByRole("button", { name: ui.withQuestion }).click();
  const draw = page.getByRole("button", { name: ui.drawMyCards });
  await expect(draw).toBeDisabled();
  await page.getByPlaceholder(ui.questionPlaceholder).fill(question);
  await draw.click();
}

/** Reveals the spread, asks for the reading and checks the displayed result. */
async function revealAndRead(page: Page, gemini: GeminiFake, language: Language) {
  const ui = UI[language];
  const text = FAKE_READING[language];

  await revealAllCards(page, 3);
  await page.getByRole("button", { name: ui.getReading }).click();

  await expect(page.getByRole("heading", { level: 1, name: text.title })).toBeVisible();
  expect(gemini.readingRequests).toHaveLength(1);
  const request = gemini.readingRequests[0];
  expect(request.language).toBe(language);
  expect(request.cardIds).toHaveLength(3);

  await expect(page.getByText(text.summary)).toBeVisible();
  for (const [i, id] of request.cardIds.entries()) {
    const card = getCard(id);
    expect(card, `drawn card ${id} exists`).toBeDefined();
    await expect(page.getByRole("img", { name: card!.name, exact: true })).toBeVisible();
    await expect(page.getByText(text.labels[i], { exact: true })).toBeVisible();
    await expect(page.getByText(text.short(i))).toBeVisible();
  }

  // The long interpretations sit behind a disclosure.
  await expect(page.getByText(text.long(0))).toBeHidden();
  await page.getByText(ui.reflectDeeper).click();
  await expect(page.getByText(text.long(0))).toBeVisible();

  await expect(page.getByRole("heading", { name: ui.reflectionTitle })).toBeVisible();
  await expect(page.getByRole("heading", { name: ui.actionsTitle })).toBeVisible();
  for (const question of text.questions) await expect(page.getByText(question)).toBeVisible();
  for (const action of text.actions) await expect(page.getByText(action)).toBeVisible();
  await expect(page.getByText(text.closing)).toBeVisible();

  return request;
}

for (const language of ["en", "es"] as const) {
  test.describe(`guest reading (${language})`, () => {
    test("own question: intention, draw, reveal, reading", async ({ page, gemini }) => {
      const question = language === "es" ? "¿Qué necesito soltar?" : "What do I need to let go of?";
      await startReading(page, language);
      await askOwnQuestion(page, language, question);

      const request = await revealAndRead(page, gemini, language);
      expect(request.intention).toBe(question);

      // A new reading goes back to the intention menu.
      await page.getByRole("button", { name: UI[language].newReading }).click();
      await expect(page.getByRole("heading", { name: UI[language].menuTitle })).toBeVisible();
    });

    test("open reading without a question", async ({ page, gemini }) => {
      await startReading(page, language);
      await page.getByRole("button", { name: UI[language].openReading }).click();

      const request = await revealAndRead(page, gemini, language);
      expect(request.intention).toBeNull();
    });
  });
}

// Curated questions are hidden on purpose: the code stays, but the intention
// menu has no "Explore questions" entry (decision on issue #23). Remove the
// skip if that option comes back.
test("curated question: pick a question and get a reading", async ({ page, gemini }) => {
  test.skip(true, "Curated questions are hidden on purpose (issue #23)");
  await startReading(page, "en");
  await page.getByRole("button", { name: /Explore questions/ }).click();
  const question = "What pattern am I ready to finally break?";
  await page.getByRole("button", { name: question }).click();
  const request = await revealAndRead(page, gemini, "en");
  expect(request.intention).toBe(question);
});

test.describe("Gemini failures", () => {
  test("a server error shows the error state and Try again starts over", async ({ page, gemini }) => {
    await gemini.failReading(500, { error: "Could not generate a reading" });
    await startReading(page, "en");
    await askOwnQuestion(page, "en", "What do I need to let go of?");
    await revealAllCards(page, 3);
    await page.getByRole("button", { name: UI.en.getReading }).click();

    await expect(page.getByText(UI.en.error)).toBeVisible();
    // The raw server message never reaches the page.
    await expect(page.getByText("Could not generate a reading")).toHaveCount(0);
    expect(gemini.readingRequests).toHaveLength(1);

    await page.getByRole("button", { name: UI.en.tryAgain }).click();
    await expect(page.getByRole("heading", { name: UI.en.menuTitle })).toBeVisible();
  });

  test("an out-of-quota answer shows the busy message in Spanish", async ({ page, gemini }) => {
    await gemini.failReading(503, { error: "busy" });
    await startReading(page, "es");
    await page.getByRole("button", { name: UI.es.openReading }).click();
    await revealAllCards(page, 3);
    await page.getByRole("button", { name: UI.es.getReading }).click();

    await expect(page.getByText(UI.es.busy)).toBeVisible();
    await expect(page.getByRole("button", { name: UI.es.tryAgain })).toBeVisible();
  });
});
