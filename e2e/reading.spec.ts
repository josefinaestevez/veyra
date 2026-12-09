import type { Page } from "@playwright/test";
import { cardName, getCard } from "@/lib/cards";
import { REQUEST_TIMEOUT_MS } from "@/hooks/useReading";
import { test, expect, FAKE_READING, type GeminiFake } from "./fixtures";
import { revealAllCards, switchLanguage } from "./helpers";

const UI = {
  en: {
    cta: "Start your reading",
    menuTitle: "How would you like to begin?",
    withQuestion: /With a question/,
    openReading: /Open reading/,
    questionPlaceholder: "What question do you want to sit with?",
    drawMyCards: "Draw my cards",
    getReading: "Get my reading",
    reflectDeeper: "Reflect deeper",
    reflectionTitle: "Questions to reflect on",
    aiNote: "Written by an AI, inspired by your cards. A prompt for reflection, not a prediction.",
    actionsTitle: "Possible next steps",
    newReading: "Start a new reading",
    error: "We couldn't get your reading. Please try again.",
    busy: /Veyra is resting for a moment/,
    timeout: "Veyra took too long to answer. Please try again.",
    tryAgain: "Try again",
    saveToJournal: "Save to journal",
  },
  es: {
    cta: "Iniciar lectura",
    menuTitle: "¿Cómo quieres empezar?",
    withQuestion: /Con una pregunta/,
    openReading: /Lectura abierta/,
    questionPlaceholder: "¿Qué pregunta quieres explorar?",
    drawMyCards: "Sacar mis cartas",
    getReading: "Obtener mi lectura",
    reflectDeeper: "Reflexionar con más profundidad",
    reflectionTitle: "Preguntas para reflexionar",
    aiNote: "Escrito por una IA a partir de tus cartas. Una invitación a reflexionar, no una predicción.",
    actionsTitle: "Posibles próximos pasos",
    newReading: "Empezar una nueva lectura",
    error: "No hemos podido obtener tu lectura. Inténtalo de nuevo.",
    busy: /Veyra está descansando un momento/,
    timeout: "Veyra ha tardado demasiado en responder. Por favor, inténtalo de nuevo.",
    tryAgain: "Intentar de nuevo",
    saveToJournal: "Guardar en el diario",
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
    await expect(page.getByRole("img", { name: cardName(card!, language), exact: true })).toBeVisible();
    await expect(page.getByText(text.labels[i], { exact: true })).toBeVisible();
    await expect(page.getByText(text.short(i))).toBeVisible();
  }

  // The long interpretations sit behind a disclosure.
  await expect(page.getByText(text.long(0))).toBeHidden();
  await page.getByText(ui.reflectDeeper).click();
  await expect(page.getByText(text.long(0))).toBeVisible();

  await expect(page.getByRole("heading", { name: ui.reflectionTitle })).toBeVisible();
  await expect(page.getByText(ui.aiNote, { exact: true })).toBeVisible();
  await expect(page.getByRole("heading", { name: ui.actionsTitle })).toBeVisible();
  for (const question of text.questions) await expect(page.getByText(question)).toBeVisible();
  for (const action of text.actions) await expect(page.getByText(action)).toBeVisible();
  await expect(page.getByText(text.closing)).toBeVisible();
  await expect(page.getByRole("button", { name: ui.saveToJournal })).toBeVisible();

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

test.describe("Gemini failures", () => {
  test("a server error shows the error state and Start a new reading goes back to the menu", async ({
    page,
    gemini,
  }) => {
    await gemini.failReading(500, { error: "Could not generate a reading" });
    await startReading(page, "en");
    await askOwnQuestion(page, "en", "What do I need to let go of?");
    await revealAllCards(page, 3);
    await page.getByRole("button", { name: UI.en.getReading }).click();

    // The failure is announced, and focus moves to the retry button.
    await expect(page.getByRole("main").getByRole("alert")).toHaveText(UI.en.error);
    await expect(page.getByRole("button", { name: UI.en.tryAgain })).toBeFocused();
    // The raw server message never reaches the page.
    await expect(page.getByText("Could not generate a reading")).toHaveCount(0);
    expect(gemini.readingRequests).toHaveLength(1);

    await page.getByRole("button", { name: UI.en.newReading }).click();
    await expect(page.getByRole("heading", { name: UI.en.menuTitle })).toBeVisible();
  });

  test("Try again asks for the same cards and question again", async ({ page, gemini }) => {
    const question = "What do I need to let go of?";
    await gemini.failReading(500, { error: "Could not generate a reading" }, { times: 1 });
    await startReading(page, "en");
    await askOwnQuestion(page, "en", question);
    await revealAllCards(page, 3);
    await page.getByRole("button", { name: UI.en.getReading }).click();
    await expect(page.getByText(UI.en.error)).toBeVisible();

    await page.getByRole("button", { name: UI.en.tryAgain }).click();

    await expect(page.getByRole("heading", { level: 1, name: FAKE_READING.en.title })).toBeVisible();
    expect(gemini.readingRequests).toHaveLength(2);
    const [failed, retried] = gemini.readingRequests;
    expect(retried.cardIds).toEqual(failed.cardIds);
    expect(retried.intention).toBe(question);
    for (const id of failed.cardIds) {
      await expect(page.getByRole("img", { name: getCard(id)!.name, exact: true })).toBeVisible();
    }
  });

  test("a reading request that never answers times out into the error state, and Try again works", async ({
    page,
    gemini,
  }) => {
    // The page's clock runs normally until fast-forwarded past the timeout.
    await page.clock.install();
    // A request that is never answered, once; the default fake answers the retry.
    let hung = 0;
    await page.route("**/api/reading", () => void hung++, { times: 1 });

    await startReading(page, "en");
    await page.getByRole("button", { name: UI.en.openReading }).click();
    await revealAllCards(page, 3);
    await page.getByRole("button", { name: UI.en.getReading }).click();

    await expect(page.getByText("Reading what's present…")).toBeVisible();
    await expect.poll(() => hung).toBe(1);
    await page.clock.fastForward(REQUEST_TIMEOUT_MS);

    await expect(page.getByText(UI.en.timeout)).toBeVisible();
    await page.getByRole("button", { name: UI.en.tryAgain }).click();
    await expect(page.getByRole("heading", { level: 1, name: FAKE_READING.en.title })).toBeVisible();
    expect(gemini.readingRequests).toHaveLength(1);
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

test.describe("Google sign-in from Save to journal", () => {
  test("the reading survives the redirect and comes back to the reading page", async ({ page, gemini }) => {
    const question = "What do I need to let go of?";
    await startReading(page, "en");
    await askOwnQuestion(page, "en", question);
    const request = await revealAndRead(page, gemini, "en");

    // Stand in for Google and the auth callback: capture where Supabase is
    // asked to send the user back, then go to the callback's `next` page
    // without a session (no real sign-in here), which must show the reading.
    let redirectTo: string | null = null;
    await page.route("**/auth/v1/authorize**", async (route) => {
      redirectTo = new URL(route.request().url()).searchParams.get("redirect_to");
      const callbackUrl = new URL(redirectTo ?? "");
      const next = callbackUrl.searchParams.get("next") ?? "/";
      await route.fulfill({ status: 302, headers: { location: `${callbackUrl.origin}${next}` } });
    });

    await page.getByRole("button", { name: "Save to journal" }).click();
    await page.getByRole("button", { name: "Continue with Google" }).click();

    await expect.poll(() => redirectTo).not.toBeNull();
    const callback = new URL(redirectTo!);
    expect(callback.pathname).toBe("/auth/callback");
    expect(callback.searchParams.get("next")).toMatch(/^\/reading\?resume=[\w-]+$/);

    // The one-time code stays in the address bar until the reading is saved or
    // the reader starts a new one, so a reload doesn't lose it.
    await expect(page).toHaveURL(/\/reading\?resume=[\w-]+$/);
    await expect(page.getByRole("heading", { level: 1, name: FAKE_READING.en.title })).toBeVisible();
    for (const id of request.cardIds) {
      await expect(page.getByRole("img", { name: getCard(id)!.name, exact: true })).toBeVisible();
    }
    // Restored from storage, not fetched again.
    expect(gemini.readingRequests).toHaveLength(1);
    await expect(page.getByRole("button", { name: "Save to journal" })).toBeVisible();

    // Not saved yet (no session here), so a reload shows it again.
    await page.reload();
    await expect(page.getByRole("heading", { level: 1, name: FAKE_READING.en.title })).toBeVisible();
    expect(gemini.readingRequests).toHaveLength(1);

    // A new reading forgets it: the code leaves the address bar and a reload starts fresh.
    await page.getByRole("button", { name: "Start a new reading" }).click();
    await expect(page).toHaveURL(/\/reading$/);
    await page.reload();
    await expect(page.getByRole("heading", { name: UI.en.menuTitle })).toBeVisible();
    expect(await page.evaluate(() => sessionStorage.getItem("veyra:pending-reading"))).toBeNull();
  });
});

test("leaving an unsaved reading by a link asks first", async ({ page }) => {
  await page.goto("/reading");
  await page.getByRole("button", { name: /Open reading/ }).click();
  await revealAllCards(page, 3);
  await page.getByRole("button", { name: "Get my reading" }).click();
  const title = page.getByRole("heading", { level: 1, name: FAKE_READING.en.title });
  await expect(title).toBeVisible();
  const tarot = page.getByRole("banner").getByRole("link", { name: "The tarot" });

  page.once("dialog", (dialog) => dialog.dismiss());
  await tarot.click();
  await expect(title).toBeVisible();
  await expect(page).toHaveURL(/\/reading$/);

  page.once("dialog", (dialog) => dialog.accept());
  await tarot.click();
  await expect(page).toHaveURL(/\/the-tarot$/);
});
