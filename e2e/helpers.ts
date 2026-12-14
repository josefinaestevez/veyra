import { expect, type Page } from "@playwright/test";

/** Face-down cards in the spread, in either language, e.g. "Past: face-down card, press to reveal". */
export function faceDownCards(page: Page) {
  return page.getByRole("button", {
    name: /: (face-down card, press to reveal|carta boca abajo, pulsa para darle la vuelta)$/,
  });
}

/** Flips every drawn card, one at a time, waiting for each flip to register. */
export async function revealAllCards(page: Page, count: number) {
  const faceDown = faceDownCards(page);
  await expect(faceDown).toHaveCount(count);
  for (let remaining = count; remaining > 0; remaining--) {
    await faceDown.first().click();
    await expect(faceDown).toHaveCount(remaining - 1);
  }
}

/** Switches the UI language with the footer switcher. */
export async function switchLanguage(page: Page, language: "en" | "es") {
  await page
    .getByRole("contentinfo")
    .getByRole("button", { name: language === "es" ? "ES Español" : "EN English" })
    .click();
}

/** The reading menu's Reflection button, in either language. */
export function reflectionButton(page: Page) {
  return page.getByRole("button", { name: /^(Reflection|Reflexión)/ });
}

/** From the reading menu: a reflection without a question (an open reading). */
export async function startOpenReading(page: Page) {
  await reflectionButton(page).click();
  await page.getByRole("button", { name: /^(Draw my cards|Sacar mis cartas)$/ }).click();
}

/** From the opening of a reading of several cards: turns over every card, up to the cards together. */
export async function readToTheEnd(page: Page) {
  await page.getByRole("button", { name: /^(Begin|Comenzar)$/ }).click();
  const first = await page.getByRole("heading", { level: 1, name: /^(Card|Carta) 1 (of|de) \d+$/ }).textContent();
  const total = Number(first?.match(/\d+$/)?.[0]);
  for (let i = 1; i <= total; i++) {
    await page.getByRole("button", { name: /^(Turn over|Dar la vuelta)$/ }).click();
    await page
      .getByRole("button", {
        name: i < total ? /^(Next card|Siguiente carta)$/ : /^(See them together|Verlas en conjunto)$/,
      })
      .click();
  }
  await expect(
    page.getByRole("heading", { level: 1, name: /^(The cards together|Las cartas en conjunto)$/ })
  ).toBeVisible();
}
