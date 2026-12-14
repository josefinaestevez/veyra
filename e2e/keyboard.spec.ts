import type { Locator, Page } from "@playwright/test";
import { getCard } from "@/lib/cards";
import { test, expect, FAKE_READING, fakeLabel } from "./fixtures";
import { reflectionButton, startOpenReading, switchLanguage } from "./helpers";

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

  await tabTo(page, reflectionButton(page));
  await page.keyboard.press("Enter");
  // The question is optional: leave it empty for an open reading.
  await tabTo(page, page.getByRole("button", { name: "Draw my cards" }));
  await page.keyboard.press("Enter");

  // The cards are asked for at once; Begin works once the reading is ready.
  const begin = page.getByRole("button", { name: "Begin" });
  await expect(begin).toBeEnabled();
  await tabTo(page, begin);
  await page.keyboard.press("Enter");

  const keys = ["Enter", "Space", "Enter"];
  for (const [i, key] of keys.entries()) {
    // Each step starts on its heading.
    await expect(page.getByRole("heading", { level: 1, name: `Card ${i + 1} of 3` })).toBeFocused();
    const card = page.getByRole("button", { name: /: face-down card, press to reveal$/ });
    await tabTo(page, card);
    await page.keyboard.press(key);
    // Focus stays on the revealed card, which now names the card.
    await expect(page.getByRole("img", { name: new RegExp(`^${fakeLabel("en", i)}: `) })).toBeFocused();
    await expect(page.getByText(FAKE_READING.en.long(i))).toBeVisible();
    await tabTo(page, page.getByRole("button", { name: i === 2 ? "See them together" : "Next card" }));
    await page.keyboard.press("Enter");
  }

  await expect(page.getByRole("heading", { level: 1, name: "The cards together" })).toBeFocused();
  await tabTo(page, page.getByRole("button", { name: "Save to journal" }));
  const request = gemini.readingRequests[0];
  expect(request.cardIds).toHaveLength(3);
  expect(getCard(request.cardIds[0])).toBeDefined();
});

test("a daily card is turned over before Get my reading can take focus", async ({ page, gemini }) => {
  await page.goto("/reading");
  await tabTo(page, page.getByRole("button", { name: /^Daily card/ }));
  await page.keyboard.press("Enter");

  // Inert (not focusable or announced) until the card is revealed.
  const getReading = page.getByRole("button", { name: "Get my reading" });
  expect(await getReading.evaluate((el) => el.closest("[inert]") !== null)).toBe(true);
  await getReading.evaluate((el) => (el as HTMLElement).focus());
  await expect(getReading).not.toBeFocused();

  await tabTo(page, page.getByRole("button", { name: "Today: face-down card, press to reveal" }));
  await page.keyboard.press("Enter");
  await expect(page.getByRole("img", { name: /^Today: / })).toBeFocused();
  // The next Tab reaches Get my reading.
  await page.keyboard.press("Tab");
  await expect(getReading).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(page.getByRole("heading", { level: 1, name: FAKE_READING.en.title })).toBeVisible();
  expect(gemini.readingRequests).toHaveLength(1);
});

test("face-down cards are labelled in Spanish", async ({ page }) => {
  await page.goto("/");
  await switchLanguage(page, "es");
  await page.getByRole("link", { name: "Empezar una lectura" }).click();
  await startOpenReading(page);
  await page.getByRole("button", { name: "Comenzar" }).click();
  await expect(page.getByRole("heading", { level: 1, name: "Carta 1 de 3" })).toBeFocused();
  await expect(
    page.getByRole("button", { name: "La Raíz: carta boca abajo, pulsa para darle la vuelta" })
  ).toBeVisible();
});

test("the sign-in window is a keyboard-accessible modal dialog", async ({ page }) => {
  await page.goto("/");
  const signIn = page.getByRole("button", { name: "Sign in", exact: true });
  await tabTo(page, signIn);
  await page.keyboard.press("Enter");

  const dialog = page.getByRole("dialog", { name: "Welcome back" });
  await expect(dialog).toBeVisible();
  await expect(dialog.getByRole("textbox", { name: "Email" })).toBeVisible();
  await expect(dialog.getByRole("button", { name: "Close" })).toBeVisible();
  // Native modal dialogs are exposed as aria-modal.
  expect(await dialog.evaluate((el) => (el as HTMLDialogElement).matches(":modal"))).toBe(true);
  await expect.poll(() => focusIsInside(dialog)).toBe(true);

  // A native modal dialog does not wrap Tab: after its last control focus goes
  // to the browser's own UI (document.body here) and then comes back in. What
  // matters is that it never lands on the page behind, which is inert, and that
  // it returns inside the window.
  for (const key of ["Tab", "Shift+Tab"]) {
    let returned = false;
    for (let i = 0; i < 10; i++) {
      await page.keyboard.press(key);
      expect(await focusIsBehind(dialog), `focus behind the dialog after ${key} ${i + 1}`).toBe(false);
      returned ||= await focusIsInside(dialog);
    }
    expect(returned, `${key} keeps reaching the dialog's controls`).toBe(true);
  }

  // A click on plain text inside the window leaves focus in it, so Escape closes it.
  await dialog.getByText("Sign in to access your journal").click();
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
