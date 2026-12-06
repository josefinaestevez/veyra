import type { Locator, Page } from "@playwright/test";
import { getCard } from "@/lib/cards";
import { test, expect, FAKE_READING } from "./fixtures";
import { faceDownCards, switchLanguage } from "./helpers";

/** Presses Tab until `target` has focus, failing after `max` presses. */
async function tabTo(page: Page, target: Locator, max = 30) {
  for (let i = 0; i < max; i++) {
    await page.keyboard.press("Tab");
    if (await target.evaluate((el) => el === document.activeElement)) return;
  }
  throw new Error(`Tab never reached ${target}`);
}

/** Whether the focused element is inside `container`. */
function focusIsInside(container: Locator) {
  return container.evaluate((el) => el.contains(document.activeElement));
}

/** Whether focus is on an element of the page outside `container` (not on the document itself). */
function focusIsBehind(container: Locator) {
  return container.evaluate((el) => {
    const active = document.activeElement;
    return active !== null && active !== document.body && !el.contains(active);
  });
}

test("a full reading can be done with the keyboard only", async ({ page, gemini }) => {
  await page.goto("/");
  await tabTo(page, page.getByRole("link", { name: "Start your reading" }));
  await page.keyboard.press("Enter");
  await expect(page).toHaveURL(/\/reading$/);

  await tabTo(page, page.getByRole("button", { name: /Open reading/ }));
  await page.keyboard.press("Enter");

  const faceDown = faceDownCards(page);
  await expect(faceDown).toHaveCount(3);
  // Inert (not focusable or announced) until every card is revealed.
  const getReading = page.getByRole("button", { name: "Get My Reading" });
  expect(await getReading.evaluate((el) => el.closest("[inert]") !== null)).toBe(true);
  await getReading.evaluate((el) => (el as HTMLElement).focus());
  await expect(getReading).not.toBeFocused();

  const positions = ["Past", "Present", "Future"];
  const keys = ["Enter", "Space", "Enter"];
  for (const [i, position] of positions.entries()) {
    const card = page.getByRole("button", { name: `${position}: face-down card, press to reveal` });
    await tabTo(page, card);
    await page.keyboard.press(keys[i]);
    await expect(faceDown).toHaveCount(2 - i);
    // Focus stays on the revealed card, which now names the card.
    await expect(page.getByRole("img", { name: new RegExp(`^${position}: `) })).toBeFocused();
  }

  // The next Tab after the last card reaches Get My Reading.
  await page.keyboard.press("Tab");
  await expect(getReading).toBeFocused();
  await page.keyboard.press("Enter");

  await expect(page.getByRole("heading", { level: 1, name: FAKE_READING.en.title })).toBeVisible();
  const request = gemini.readingRequests[0];
  expect(request.cardIds).toHaveLength(3);
  expect(getCard(request.cardIds[0])).toBeDefined();
});

test("face-down cards are labelled in Spanish", async ({ page }) => {
  await page.goto("/");
  await switchLanguage(page, "es");
  await page.getByRole("link", { name: "Iniciar lectura" }).click();
  await page.getByRole("button", { name: /Lectura abierta/ }).click();
  await expect(page.getByRole("button", { name: "Pasado: carta boca abajo, pulsa para revelarla" })).toBeVisible();
});

test("the sign-in window is a keyboard-accessible modal dialog", async ({ page }) => {
  await page.goto("/");
  const signIn = page.getByRole("button", { name: "Sign in", exact: true });
  await tabTo(page, signIn);
  await page.keyboard.press("Enter");

  const dialog = page.getByRole("dialog", { name: "Save your reading" });
  await expect(dialog).toBeVisible();
  await expect(dialog.getByRole("textbox", { name: "Email" })).toBeVisible();
  await expect(dialog.getByRole("button", { name: "Close" })).toBeVisible();
  // Native modal dialogs are exposed as aria-modal.
  expect(await dialog.evaluate((el) => (el as HTMLDialogElement).matches(":modal"))).toBe(true);
  await expect.poll(() => focusIsInside(dialog)).toBe(true);

  // A native modal dialog does not wrap Tab: after its last control focus goes
  // to the browser's own UI (document.body here) and then comes back in. What
  // matters is that it never lands on the page behind, which is inert, and that
  // it returns inside the window (it has 7 focusable controls).
  for (const key of ["Tab", "Shift+Tab"]) {
    let returned = false;
    for (let i = 0; i < 10; i++) {
      await page.keyboard.press(key);
      expect(await focusIsBehind(dialog), `focus behind the dialog after ${key} ${i + 1}`).toBe(false);
      returned ||= await focusIsInside(dialog);
    }
    expect(returned, `${key} keeps reaching the dialog's controls`).toBe(true);
  }

  // Also after a click on plain text inside the window; a click there puts
  // focus back in the window, so Escape still closes it.
  const text = dialog.getByText("Create a free account to build your journal");
  await text.click();
  await page.keyboard.press("Shift+Tab");
  expect(await focusIsBehind(dialog), "focus behind the dialog after a click on text").toBe(false);
  await text.click();

  await page.keyboard.press("Escape");
  await expect(dialog).toBeHidden();
  await expect(signIn).toBeFocused();

  // It opens again with a fresh form, and the close button also returns focus.
  await signIn.press("Enter");
  await expect(dialog).toBeVisible();
  await dialog.getByRole("button", { name: "Close" }).press("Enter");
  await expect(dialog).toBeHidden();
  await expect(signIn).toBeFocused();
});
