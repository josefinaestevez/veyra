import { expect, type Page } from "@playwright/test";

/** Face-down cards in the spread, in either language, e.g. "Past: face-down card, press to reveal". */
export function faceDownCards(page: Page) {
  return page.getByRole("button", {
    name: /: (face-down card, press to reveal|carta boca abajo, pulsa para revelarla)$/,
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
    .getByRole("button", { name: language === "es" ? /^(ES|Español)$/ : /^(EN|English)$/ })
    .click();
}
