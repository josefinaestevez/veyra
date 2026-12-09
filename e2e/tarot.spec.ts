import { cardDescription } from "@/lib/cardDescriptions";
import { cardKeywords, getCard } from "@/lib/cards";
import { test, expect } from "./fixtures";
import { switchLanguage } from "./helpers";

const magician = getCard("the-magician")!;

test("browse the tarot, search, and open a card page", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("link", { name: "The cards" }).click();
  await expect(page).toHaveURL(/\/cards$/);
  await expect(page.getByRole("heading", { level: 1, name: "The cards" })).toBeVisible();

  const cardLinks = page.locator('main a[href^="/cards/"]');
  await expect(page.getByRole("heading", { level: 2, name: "Major Arcana" })).toBeVisible();
  await expect(cardLinks).toHaveCount(78);

  const search = page.getByPlaceholder("Search by name, keyword, or meaning…");
  await search.fill("magician");
  await expect(cardLinks).toHaveCount(1);
  await search.fill("zzzz-no-such-card");
  await expect(page.getByText("No cards match your search.")).toBeVisible();
  await search.fill("magician");

  await page.getByRole("link", { name: /The Magician/ }).click();
  await expect(page).toHaveURL(/\/cards\/the-magician$/);
  await expect(page.getByRole("heading", { level: 1, name: "The Magician" })).toBeVisible();
  await expect(page.getByText(cardDescription(magician).en)).toBeVisible();
  for (const keyword of magician.keywords) {
    await expect(page.getByText(keyword, { exact: true })).toBeVisible();
  }

  // The page follows the selected language, at the /es URL.: name, labels, description, keywords.
  await switchLanguage(page, "es");
  await expect(page).toHaveURL(/\/es\/cards\/the-magician$/);
  await expect(page.getByRole("heading", { level: 1, name: "El Mago" })).toBeVisible();
  await expect(page.getByRole("img", { name: "El Mago" })).toBeVisible();
  await expect(page.getByText("1 — Arcanos Mayores")).toBeVisible();
  await expect(page.getByText(cardDescription(magician).es)).toBeVisible();
  await expect(page.getByText("Palabras clave")).toBeVisible();
  for (const keyword of cardKeywords(magician, "es")) {
    await expect(page.getByText(keyword, { exact: true })).toBeVisible();
  }

  // Prev / next navigation between cards.
  await page.getByRole("link", { name: /La Sacerdotisa/ }).click();
  await expect(page.getByRole("heading", { level: 1, name: "La Sacerdotisa" })).toBeVisible();
  await page.getByRole("link", { name: /Volver a todas las cartas/ }).click();
  await expect(page).toHaveURL(/\/es\/cards$/);
  await expect(page.getByRole("heading", { level: 1, name: "Las cartas" })).toBeVisible();
  const spanishCardLinks = page.locator('main a[href^="/es/cards/"]');

  // The browser shows and searches the Spanish names and keywords.
  await expect(page.getByRole("link", { name: /As de Copas/ })).toBeVisible();
  await page.getByPlaceholder("Buscar por nombre, palabra clave o significado…").fill("sacerdotisa");
  await expect(spanishCardLinks).toHaveCount(1);
  await page.getByPlaceholder("Buscar por nombre, palabra clave o significado…").fill("fuerza de voluntad");
  await expect(page.getByRole("link", { name: /El Mago/ })).toBeVisible();
});
