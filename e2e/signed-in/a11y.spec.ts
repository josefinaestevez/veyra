import { expectNoA11yViolations } from "../axe";
import { FAKE_READING } from "../fixtures";
import { revealAllCards } from "../helpers";
import { expect, insertReading, signIn, test } from "./fixtures";

/** Accessibility of the signed-in pages, and where focus lands after signing in (#53). */

test("the journal and a journal entry pass the axe checks", async ({ page, account, admin }) => {
  const id = await insertReading(admin, account.id, {
    title: "A Reading To Check",
    cardIds: ["the-magician", "the-star", "the-moon"],
    intention: "Where am I headed?",
  });
  await page.goto("/");
  await signIn(page, account);

  await page.goto("/journal");
  await expect(page.getByText("A Reading To Check")).toBeVisible();
  await expectNoA11yViolations(page, "journal");

  await page.goto(`/journal/${id}`);
  await expect(page.getByRole("heading", { level: 1, name: "A Reading To Check" })).toBeVisible();
  await expectNoA11yViolations(page, "journal entry");
  await page.getByText("Reflect deeper").click();
  await expectNoA11yViolations(page, "journal entry, long interpretations open");

  await page.goto("/journal/00000000-0000-4000-8000-000000000000");
  await expect(
    page.getByRole("heading", { level: 1, name: "This reading isn't in your journal. It may have been removed." }),
  ).toBeVisible();
  await expectNoA11yViolations(page, "journal entry not found");
});

test("after signing in from the home page, focus stays on the button that opened the window", async ({
  page,
  account,
}) => {
  await page.goto("/");
  await signIn(page, account);
  await expect(page.getByRole("button", { name: "Sign out" })).toBeFocused();
});

test("after signing in from the header, focus stays on the button that opened the window", async ({
  page,
  account,
}) => {
  await page.goto("/the-tarot");
  await signIn(page, account);
  await expect(page.getByRole("banner").getByRole("button", { name: "Sign out" })).toBeFocused();
});

test("signing in from Save to journal moves focus to the saved message", async ({ page, account }) => {
  await page.goto("/reading");
  await page.getByRole("button", { name: /Open reading/ }).click();
  await revealAllCards(page, 3);
  await page.getByRole("button", { name: "Get My Reading" }).click();
  await expect(page.getByRole("heading", { level: 1, name: FAKE_READING.en.title })).toBeVisible();

  await page.getByRole("button", { name: "Save to journal" }).click();
  const dialog = page.getByRole("dialog");
  await dialog.getByRole("button", { name: "Sign In", exact: true }).click();
  await dialog.getByRole("textbox", { name: "Email" }).fill(account.email);
  await dialog.getByLabel("Password").fill(account.password);
  await dialog.getByRole("button", { name: "Sign in", exact: true }).click();

  await expect(dialog).toBeHidden();
  await expect(page.getByText("✦ Saved to your journal")).toBeFocused();
});
