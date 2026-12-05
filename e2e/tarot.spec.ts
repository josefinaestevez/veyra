import { getCard } from "@/lib/cards";
import { test, expect } from "./fixtures";
import { switchLanguage } from "./helpers";

const magician = getCard("the-magician")!;

test("browse the tarot, search, and open a card page", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("link", { name: "The Tarot" }).click();
  await expect(page).toHaveURL(/\/the-tarot$/);
  await expect(page.getByRole("heading", { level: 1, name: "The Tarot" })).toBeVisible();

  const cardLinks = page.locator('main a[href^="/the-tarot/"]');
  await expect(page.getByRole("heading", { level: 2, name: "Major Arcana" })).toBeVisible();
  await expect(cardLinks).toHaveCount(78);

  const search = page.getByPlaceholder("Search by name, keyword, or meaning…");
  await search.fill("magician");
  await expect(cardLinks).toHaveCount(1);
  await search.fill("zzzz-no-such-card");
  await expect(page.getByText("No cards match your search.")).toBeVisible();
  await search.fill("magician");

  await page.getByRole("link", { name: /The Magician/ }).click();
  await expect(page).toHaveURL(/\/the-tarot\/the-magician$/);
  await expect(page.getByRole("heading", { level: 1, name: "The Magician" })).toBeVisible();
  await expect(page.getByText(magician.description.en)).toBeVisible();
  for (const keyword of magician.keywords) {
    await expect(page.getByText(keyword, { exact: true })).toBeVisible();
  }

  // The description follows the selected language.
  await switchLanguage(page, "es");
  await expect(page.getByText(magician.description.es)).toBeVisible();

  // Prev / next navigation between cards.
  await page.getByRole("link", { name: /The High Priestess/ }).click();
  await expect(page.getByRole("heading", { level: 1, name: "The High Priestess" })).toBeVisible();
  await page.getByRole("link", { name: /Back to all cards/ }).click();
  await expect(page.getByRole("heading", { level: 1, name: "El Tarot" })).toBeVisible();
});
