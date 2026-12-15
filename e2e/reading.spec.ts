import type { Page } from "@playwright/test";
import { cardName, getCard } from "@/lib/cards";
import { REQUEST_TIMEOUT_MS } from "@/hooks/useReading";
import { test, expect, FAKE_READING, fakeLabel, type GeminiFake } from "./fixtures";
import { readToTheEnd, revealAllCards } from "./helpers";
import { expectNoA11yViolations } from "./axe";

const UI = {
  en: {
    cta: "Start your reading",
    menuTitle: "What would you like to explore?",
    types: {
      daily: /^Daily card/,
      reflection: /^Reflection/,
      "big-picture": /^Big picture/,
      deeper: /^Deeper reading/,
    },
    question: /If something is on your mind/,
    noQuestion: "You don't need a question.",
    starter: "A decision",
    starterText: "A decision I'm facing: ",
    back: "← Reading types",
    drawMyCards: "Draw my cards",
    getReading: "Get my reading",
    oneCardConfirm: "This is your card. When you're ready, receive your reading.",
    begin: "Begin",
    turnOver: "Turn over",
    nextCard: "Next card",
    toTogether: "See them together",
    progress: (n: number, total: number) => `Card ${n} of ${total}`,
    together: "The cards together",
    preparing: "Preparing your reading…",
    reflectDeeper: "Reflect deeper",
    reflectionTitle: "Questions to reflect on",
    aiNote: "Written by an AI, inspired by your cards. A prompt for reflection, not a prediction.",
    actionsTitle: "Possible next steps",
    newReading: "Start a new reading",
    error: "We couldn't get your reading. Please try again.",
    busy: /The star is resting for a moment/,
    timeout: "Lucero took too long to answer. Please try again.",
    tryAgain: "Try again",
    saveToJournal: "Save to journal",
  },
  es: {
    cta: "Empezar una lectura",
    menuTitle: "¿Sobre qué te gustaría reflexionar hoy?",
    types: {
      daily: /^Carta del día/,
      reflection: /^Reflexión/,
      "big-picture": /^Visión de conjunto/,
      deeper: /^Lectura profunda/,
    },
    question: /Si algo te ronda la cabeza/,
    noQuestion: "No necesitas una pregunta.",
    starter: "Una decisión",
    starterText: "Una decisión que tengo delante: ",
    back: "← Tipos de lectura",
    drawMyCards: "Sacar mis cartas",
    getReading: "Leer mi carta",
    oneCardConfirm: "Esta es tu carta. Mírala con calma antes de leerla.",
    begin: "Comenzar",
    turnOver: "Dar la vuelta",
    nextCard: "Siguiente carta",
    toTogether: "Verlas en conjunto",
    progress: (n: number, total: number) => `Carta ${n} de ${total}`,
    together: "Las cartas en conjunto",
    preparing: "Preparando tu lectura…",
    reflectDeeper: "Seguir leyendo",
    reflectionTitle: "Preguntas para reflexionar",
    aiNote: "Escrito por una IA a partir de tus cartas. Una invitación a reflexionar, no una predicción.",
    actionsTitle: "Posibles próximos pasos",
    newReading: "Empezar una nueva lectura",
    error: "No hemos podido obtener tu lectura. Inténtalo de nuevo.",
    busy: /El lucero descansa un momento/,
    timeout: "Lucero ha tardado demasiado en responder. Inténtalo de nuevo.",
    tryAgain: "Intentar de nuevo",
    saveToJournal: "Guardar en tu diario",
  },
} as const;

type Language = keyof typeof UI;

/** Home → reading page → intention menu. */
async function startReading(page: Page, language: Language) {
  await page.goto(language === "es" ? "/es" : "/");
  await page.getByRole("link", { name: UI[language].cta }).click();
  await expect(page).toHaveURL(language === "es" ? /\/es\/reading$/ : /\/reading$/);
  await expect(page.getByRole("heading", { name: UI[language].menuTitle })).toBeVisible();
}

type ReadingType = keyof (typeof UI)["en"]["types"];

/** Picks a reading type on the menu. */
async function chooseType(page: Page, language: Language, type: ReadingType) {
  await page.getByRole("button", { name: UI[language].types[type] }).click();
}

/** A reflection with the reader's question, or an open one when `question` is null. */
async function askOwnQuestion(
  page: Page,
  language: Language,
  question: string | null,
  type: ReadingType = "reflection"
) {
  const ui = UI[language];
  await chooseType(page, language, type);
  // Saying a question isn't needed comes first.
  await expect(page.getByText(ui.noQuestion)).toBeVisible();
  if (question !== null) await page.getByLabel(ui.question).fill(question);
  await page.getByRole("button", { name: ui.drawMyCards }).click();
}

/**
 * Reads the drawn cards and checks the result. A single card is turned over,
 * then asked for and shown on one page. Several cards are asked for at once
 * and read one card at a time, ending on the cards together.
 */
async function revealAndRead(page: Page, gemini: GeminiFake, language: Language, cardCount = 3) {
  const ui = UI[language];
  const text = FAKE_READING[language];

  if (cardCount === 1) {
    await revealAllCards(page, cardCount);
    // Faded in once the card is turned: opacity 0 still counts as visible.
    await expect(page.getByText(ui.oneCardConfirm).locator("..")).toHaveCSS("opacity", "1");
    await page.getByRole("button", { name: ui.getReading }).click();
  }

  await expect(page.getByRole("heading", { level: 1, name: text.title })).toBeVisible();
  expect(gemini.readingRequests).toHaveLength(1);
  const request = gemini.readingRequests[0];
  expect(request.language).toBe(language);
  expect(request.cardIds).toHaveLength(cardCount);

  if (cardCount > 1) {
    await readStepByStep(page, language, request.cardIds);
  } else {
    await expect(page.getByText(text.summary)).toBeVisible();
    const card = getCard(request.cardIds[0]);
    expect(card, `drawn card ${request.cardIds[0]} exists`).toBeDefined();
    await expect(page.getByRole("img", { name: cardName(card!, language), exact: true })).toBeVisible();
    await expect(page.getByText(fakeLabel(language, 0), { exact: true })).toBeVisible();
    await expect(page.getByText(text.short(0))).toBeVisible();

    // The long interpretation sits behind a disclosure.
    await expect(page.getByText(text.long(0))).toBeHidden();
    await page.getByText(ui.reflectDeeper).click();
    await expect(page.getByText(text.long(0))).toBeVisible();
  }

  await expect(page.getByRole("heading", { name: ui.reflectionTitle })).toBeVisible();
  await expect(page.getByText(ui.aiNote, { exact: true })).toBeVisible();
  await expect(page.getByRole("heading", { name: ui.actionsTitle })).toBeVisible();
  for (const question of text.questions) await expect(page.getByText(question)).toBeVisible();
  for (const action of text.actions) await expect(page.getByText(action)).toBeVisible();
  await expect(page.getByText(text.closing)).toBeVisible();
  // The cards together: only when there is more than one card.
  const together = page.getByRole("heading", {
    name: language === "es" ? "Las cartas en conjunto" : "The cards together",
  });
  if (cardCount > 1) {
    await expect(together).toBeVisible();
    await expect(page.getByText(text.together)).toBeVisible();
  } else {
    await expect(together).toHaveCount(0);
  }
  await expect(page.getByRole("button", { name: ui.saveToJournal })).toBeVisible();

  return request;
}

/** From the opening of a reading of several cards: each card, then the cards together. */
async function readStepByStep(page: Page, language: Language, cardIds: string[]) {
  const ui = UI[language];
  const text = FAKE_READING[language];
  const total = cardIds.length;

  // The summary waits for the end.
  await expect(page.getByText(text.summary)).toHaveCount(0);
  await page.getByRole("button", { name: ui.begin }).click();

  for (const [i, id] of cardIds.entries()) {
    const name = cardName(getCard(id)!, language);
    // Each step's heading takes focus.
    await expect(page.getByRole("heading", { level: 1, name: ui.progress(i + 1, total) })).toBeFocused();
    await expect(page.getByText(text.short(i))).toHaveCount(0);
    await page.getByRole("button", { name: ui.turnOver }).click();
    await expect(page.getByRole("img", { name: `${fakeLabel(language, i)}: ${name}`, exact: true })).toBeVisible();
    // The deeper text is shown with the short one.
    await expect(page.getByText(text.short(i))).toBeVisible();
    await expect(page.getByText(text.long(i))).toBeVisible();
    await page.getByRole("button", { name: i === total - 1 ? ui.toTogether : ui.nextCard }).click();
  }

  await expect(page.getByRole("heading", { level: 1, name: ui.together })).toBeFocused();
  await expect(page.getByText(text.summary)).toBeVisible();
  await expect(page.getByText(text.together)).toBeVisible();
  for (const id of cardIds) {
    await expect(page.getByRole("img", { name: cardName(getCard(id)!, language), exact: true })).toBeVisible();
  }
}

for (const language of ["en", "es"] as const) {
  test.describe(`guest reading (${language})`, () => {
    test("own question: intention, draw, reveal, reading", async ({ page, gemini }) => {
      const question = language === "es" ? "¿Qué necesito soltar?" : "What do I need to let go of?";
      await startReading(page, language);
      await askOwnQuestion(page, language, question);

      const request = await revealAndRead(page, gemini, language);
      expect(request.intention).toBe(question);

      // A new reading asks first, since this one isn't saved, then goes back to the intention menu.
      const newReading = page.getByRole("button", { name: UI[language].newReading });
      page.once("dialog", (dialog) => dialog.dismiss());
      await newReading.click();
      await expect(newReading).toBeVisible();
      page.once("dialog", (dialog) => dialog.accept());
      await newReading.click();
      await expect(page.getByRole("heading", { name: UI[language].menuTitle })).toBeVisible();
    });

    test("open reading without a question", async ({ page, gemini }) => {
      await startReading(page, language);
      await askOwnQuestion(page, language, null);

      const request = await revealAndRead(page, gemini, language);
      expect(request.intention).toBeNull();
      expect(request.readingType).toBe("reflection");
    });

    test("daily card: one card, drawn without the question step", async ({ page, gemini }) => {
      await startReading(page, language);
      await chooseType(page, language, "daily");
      await expect(page.getByLabel(UI[language].question)).toHaveCount(0);

      const request = await revealAndRead(page, gemini, language, 1);
      expect(request.readingType).toBe("daily");
      expect(request.intention).toBeNull();
    });

    test("on a phone, the question step starts at the top, back link in view", async ({ page }) => {
      await page.setViewportSize({ width: 375, height: 812 });
      await startReading(page, language);
      // Scrolled down the menu, as when reaching its last type on a phone.
      await page.evaluate(() => window.scrollTo({ top: document.body.scrollHeight, behavior: "instant" }));
      expect(await page.evaluate(() => window.scrollY)).toBeGreaterThan(0);
      await chooseType(page, language, "deeper");
      const back = page.getByRole("button", { name: UI[language].back });
      await expect(back).toBeVisible();
      await expect.poll(() => page.evaluate(() => window.scrollY)).toBe(0);
    });

    test("big picture: three Major Arcana, with a question", async ({ page, gemini }) => {
      await startReading(page, language);
      await askOwnQuestion(
        page,
        language,
        language === "es" ? "¿Qué etapa empieza?" : "What chapter is starting?",
        "big-picture"
      );
      // The opening names the reading type, not "3-card spread".
      await expect(
        page.getByRole("main").getByText(language === "es" ? "Visión de conjunto" : "Big picture", { exact: true })
      ).toBeVisible();

      const request = await revealAndRead(page, gemini, language);
      expect(request.readingType).toBe("big-picture");
      for (const id of request.cardIds) expect(getCard(id)?.suit, id).toBeUndefined();
    });

    test("deeper reading: seven cards from the full deck", async ({ page, gemini }) => {
      await startReading(page, language);
      await askOwnQuestion(page, language, language === "es" ? "¿Me mudo?" : "Should I move?", "deeper");

      const request = await revealAndRead(page, gemini, language, 7);
      expect(request.readingType).toBe("deeper");
    });

    test("a lesson's link opens a reading type: the question step, or a daily card drawn at once", async ({
      page,
      gemini,
    }) => {
      const ui = UI[language];
      const reading = language === "es" ? "/es/reading" : "/reading";

      await page.goto(`${reading}?type=deeper`);
      await expect(page.getByRole("heading", { level: 1, name: ui.types.deeper })).toBeVisible();
      await expect(page.getByLabel(ui.question)).toBeVisible();
      // Used once: the address no longer asks for it.
      await expect(page).toHaveURL((url) => url.pathname === reading && url.search === "");
      // Back goes to the menu, as from a type chosen there.
      await page.getByRole("button", { name: ui.back }).click();
      await expect(page.getByRole("heading", { name: ui.menuTitle })).toBeVisible();

      await page.goto(`${reading}?type=daily`);
      await expect(page).toHaveURL((url) => url.pathname === reading && url.search === "");
      const request = await revealAndRead(page, gemini, language, 1);
      expect(request.readingType).toBe("daily");

      // An unknown type opens the menu, and is dropped too.
      await page.goto(`${reading}?type=nonsense`);
      await expect(page.getByRole("heading", { name: ui.menuTitle })).toBeVisible();
      await expect(page).toHaveURL((url) => url.pathname === reading && url.search === "");
    });

    test("a starter chip begins the question without losing what was typed, and back keeps it", async ({ page }) => {
      const ui = UI[language];
      await startReading(page, language);
      await chooseType(page, language, "reflection");
      // The heading of the new step takes focus from the menu button that is gone.
      await expect(page.getByRole("heading", { level: 1, name: ui.types.reflection })).toBeFocused();

      const question = page.getByLabel(ui.question);
      await question.fill("Madrid?");
      await page.getByRole("button", { name: ui.starter, exact: true }).click();
      await expect(question).toHaveValue(`${ui.starterText}Madrid?`);
      await expect(question).toBeFocused();

      await page.getByRole("button", { name: ui.back }).click();
      await expect(page.getByRole("heading", { name: ui.menuTitle })).toBeVisible();
      await chooseType(page, language, "big-picture");
      await expect(page.getByLabel(ui.question)).toHaveValue(`${ui.starterText}Madrid?`);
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
    // Several cards are asked for as soon as they are drawn.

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
    await expect(page.getByText(UI.en.error)).toBeVisible();

    await page.getByRole("button", { name: UI.en.tryAgain }).click();

    await expect(page.getByRole("heading", { level: 1, name: FAKE_READING.en.title })).toBeVisible();
    expect(gemini.readingRequests).toHaveLength(2);
    const [failed, retried] = gemini.readingRequests;
    expect(retried.cardIds).toEqual(failed.cardIds);
    expect(retried.intention).toBe(question);
    await readToTheEnd(page);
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
    await askOwnQuestion(page, "en", null);
    // The opening shows while the reading is written.
    await expect(page.getByText(UI.en.preparing)).toBeVisible();
    await expect(page.getByRole("button", { name: UI.en.begin })).toBeDisabled();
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
    await askOwnQuestion(page, "es", null);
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
    // A restored reading of several cards shows whole on one page, to be saved.
    for (const [i, id] of request.cardIds.entries()) {
      await expect(page.getByRole("img", { name: getCard(id)!.name, exact: true })).toBeVisible();
      await expect(page.getByText(fakeLabel("en", i), { exact: true })).toBeVisible();
      await expect(page.getByText(FAKE_READING.en.short(i))).toBeVisible();
    }
    await page.getByText(UI.en.reflectDeeper).click();
    await expect(page.getByText(FAKE_READING.en.long(2))).toBeVisible();
    await expectNoA11yViolations(page, "restored reading of several cards");
    // Restored from storage, not fetched again.
    expect(gemini.readingRequests).toHaveLength(1);
    await expect(page.getByRole("button", { name: "Save to journal" })).toBeVisible();

    // Not saved yet (no session here), so a reload shows it again.
    await page.reload();
    await expect(page.getByRole("heading", { level: 1, name: FAKE_READING.en.title })).toBeVisible();
    expect(gemini.readingRequests).toHaveLength(1);

    // A new reading asks first, since it isn't saved, then forgets it: the code
    // leaves the address bar and a reload starts fresh.
    page.once("dialog", (dialog) => dialog.accept());
    await page.getByRole("button", { name: "Start a new reading" }).click();
    await expect(page).toHaveURL(/\/reading$/);
    await page.reload();
    await expect(page.getByRole("heading", { name: UI.en.menuTitle })).toBeVisible();
    expect(await page.evaluate(() => sessionStorage.getItem("veyra:pending-reading"))).toBeNull();
  });
});

test.describe("Sign in with Apple from Save to journal", () => {
  for (const language of ["en", "es"] as const) {
    test(`${language}: asks Supabase for Apple and comes back to the reading`, async ({ page, gemini }) => {
      const ui = { en: "Continue with Apple", es: "Continuar con Apple" }[language];
      const save = UI[language].saveToJournal;
      await startReading(page, language);
      await askOwnQuestion(page, language, null);
      await revealAndRead(page, gemini, language);

      // Stand in for Apple and the auth callback, as for Google above. Apple
      // answers Supabase with a form post; what matters here is the provider
      // asked for and where Supabase is asked to send the reader back.
      let authorize: URL | null = null;
      await page.route("**/auth/v1/authorize**", async (route) => {
        authorize = new URL(route.request().url());
        const callbackUrl = new URL(authorize.searchParams.get("redirect_to") ?? "");
        const next = callbackUrl.searchParams.get("next") ?? "/";
        await route.fulfill({ status: 302, headers: { location: `${callbackUrl.origin}${next}` } });
      });

      await page.getByRole("button", { name: save }).click();
      await page.getByRole("dialog").getByRole("button", { name: ui }).click();

      await expect.poll(() => authorize).not.toBeNull();
      expect(authorize!.searchParams.get("provider")).toBe("apple");
      // PKCE: the code comes back to the auth callback, which exchanges it.
      expect(authorize!.searchParams.get("code_challenge")).toBeTruthy();
      const callback = new URL(authorize!.searchParams.get("redirect_to")!);
      expect(callback.pathname).toBe("/auth/callback");
      const prefix = language === "es" ? "/es" : "";
      expect(callback.searchParams.get("next")).toMatch(new RegExp(`^${prefix}/reading\\?resume=[\\w-]+$`));

      // The reading kept for the round trip is shown again, not fetched again.
      await expect(page).toHaveURL(/\/reading\?resume=[\w-]+$/);
      await expect(page.getByRole("heading", { level: 1, name: FAKE_READING[language].title })).toBeVisible();
      expect(gemini.readingRequests).toHaveLength(1);
      await expect(page.getByRole("button", { name: save })).toBeVisible();
    });
  }
});

test("leaving an unsaved reading by a link asks first", async ({ page }) => {
  await page.goto("/reading");
  await askOwnQuestion(page, "en", null);
  const title = page.getByRole("heading", { level: 1, name: FAKE_READING.en.title });
  await expect(title).toBeVisible();
  const tarot = page.getByRole("banner").getByRole("link", { name: "The cards" });

  page.once("dialog", (dialog) => dialog.dismiss());
  await tarot.click();
  await expect(title).toBeVisible();
  await expect(page).toHaveURL(/\/reading$/);

  page.once("dialog", (dialog) => dialog.accept());
  await tarot.click();
  await expect(page).toHaveURL(/\/cards$/);
});

test("step by step: Back keeps cards turned and returns to the opening", async ({ page, gemini }) => {
  const ui = UI.en;
  const text = FAKE_READING.en;
  await page.goto("/reading");
  await askOwnQuestion(page, "en", null);
  await expect(page.getByRole("heading", { level: 1, name: text.title })).toBeVisible();
  const [first] = gemini.readingRequests[0].cardIds;

  await page.getByRole("button", { name: ui.begin }).click();
  await page.getByRole("button", { name: ui.turnOver }).click();
  await page.getByRole("button", { name: ui.nextCard }).click();
  await expect(page.getByRole("heading", { level: 1, name: ui.progress(2, 3) })).toBeFocused();

  await page.getByRole("button", { name: "Back", exact: true }).click();
  await expect(page.getByRole("heading", { level: 1, name: ui.progress(1, 3) })).toBeFocused();
  await expect(page.getByRole("img", { name: `${fakeLabel("en", 0)}: ${getCard(first)!.name}` })).toBeVisible();
  await expect(page.getByText(text.short(0))).toBeVisible();
  await expect(page.getByRole("button", { name: ui.nextCard })).toBeVisible();

  await page.getByRole("button", { name: "Back", exact: true }).click();
  await expect(page.getByRole("heading", { level: 1, name: text.title })).toBeFocused();
  expect(gemini.readingRequests).toHaveLength(1);
});

test("step by step: the browser's Back goes to the previous card, not away from the reading (#256)", async ({
  page,
  gemini,
}) => {
  const ui = UI.en;
  const text = FAKE_READING.en;
  await page.goto("/reading");
  await askOwnQuestion(page, "en", null);
  await expect(page.getByRole("heading", { level: 1, name: text.title })).toBeVisible();

  await page.getByRole("button", { name: ui.begin }).click();
  await page.getByRole("button", { name: ui.turnOver }).click();
  await page.getByRole("button", { name: ui.nextCard }).click();
  await expect(page.getByRole("heading", { level: 1, name: ui.progress(2, 3) })).toBeFocused();

  await page.goBack();
  await expect(page.getByRole("heading", { level: 1, name: ui.progress(1, 3) })).toBeFocused();
  // Still turned, as with the page's own Back.
  await expect(page.getByText(text.short(0))).toBeVisible();
  await expect(page).toHaveURL(/\/reading$/);

  await page.goForward();
  await expect(page.getByRole("heading", { level: 1, name: ui.progress(2, 3) })).toBeFocused();

  await page.goBack();
  await page.goBack();
  await expect(page.getByRole("heading", { level: 1, name: text.title })).toBeFocused();
  await expect(page).toHaveURL(/\/reading$/);
  expect(gemini.readingRequests).toHaveLength(1);
});

test("step by step: a double tap on Back stops at the opening (#256)", async ({ page }) => {
  const ui = UI.en;
  const text = FAKE_READING.en;
  await page.goto("/reading");
  await askOwnQuestion(page, "en", null);
  await page.getByRole("button", { name: ui.begin }).click();
  await expect(page.getByRole("heading", { level: 1, name: ui.progress(1, 3) })).toBeFocused();

  await page.getByRole("button", { name: "Back", exact: true }).dblclick();
  await expect(page.getByRole("heading", { level: 1, name: text.title })).toBeFocused();
  await expect(page).toHaveURL(/\/reading$/);
});

test("step by step: back into a reading left by a link, one Back leaves the page (#256)", async ({ page }) => {
  const ui = UI.en;
  await page.goto("/");
  await page.goto("/reading");
  await askOwnQuestion(page, "en", null);
  await page.getByRole("button", { name: ui.begin }).click();
  await page.getByRole("button", { name: ui.turnOver }).click();
  await page.getByRole("button", { name: ui.nextCard }).click();
  await expect(page.getByRole("heading", { level: 1, name: ui.progress(2, 3) })).toBeFocused();

  page.once("dialog", (dialog) => dialog.accept());
  await page.getByRole("banner").getByRole("link", { name: "The cards" }).click();
  await expect(page).toHaveURL(/\/cards$/);

  await page.goBack();
  await expect(page).toHaveURL(/\/reading$/);
  // The reading is gone; its steps' entries go too, so Back leaves at once.
  await page.waitForFunction(() => !(window.history.state as { readingStep?: unknown } | null)?.readingStep);
  await page.goBack();
  await expect(page).toHaveURL(/\/$/);
});
