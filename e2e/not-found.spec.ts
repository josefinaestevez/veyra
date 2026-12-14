import { test, expect } from "./fixtures";

test("an unknown URL returns 404 with a themed page and a link home", async ({ page }) => {
  const response = await page.goto("/no-such-page");
  expect(response?.status()).toBe(404);

  const main = page.getByRole("main");
  await expect(main.getByRole("heading", { level: 1, name: "Page not found" })).toBeVisible();
  await expect(page.getByRole("heading", { level: 1 })).toHaveCount(1);
  await expect(main.getByText("This page doesn't exist, or it has moved.")).toBeVisible();
  await expect(page.getByRole("banner")).toBeVisible();
  await expect(page.getByRole("contentinfo")).toBeVisible();
  await expect(main.getByRole("link", { name: "Explore the cards" })).toHaveAttribute("href", "/cards");

  await main.getByRole("link", { name: "Back to home" }).click();
  await expect(page).toHaveURL(/\/$/);
  await expect(page.getByRole("heading", { level: 1, name: /^Lucero Tarot$/i })).toBeVisible();
});

test("an unknown card returns 404 with a link to the card library", async ({ page }) => {
  const response = await page.goto("/cards/no-such-card");
  expect(response?.status()).toBe(404);

  const main = page.getByRole("main");
  await expect(main.getByRole("heading", { level: 1, name: "Card not found." })).toBeVisible();
  await main.getByRole("link", { name: "← Back to all cards" }).click();
  await expect(page).toHaveURL(/\/cards$/);
  await expect(page.getByRole("heading", { level: 1, name: "The cards" })).toBeVisible();
});

test("/oauth/consent no longer starts a Google sign-in", async ({ page }) => {
  let authorize = 0;
  await page.route("**/auth/v1/authorize**", (route) => {
    authorize++;
    return route.abort();
  });
  const response = await page.goto("/oauth/consent");
  expect(response?.status()).toBe(404);
  await expect(page.getByRole("heading", { level: 1, name: "Page not found" })).toBeVisible();
  expect(authorize).toBe(0);
});

test.describe("Spanish browser", () => {
  test.use({ locale: "es-ES" });

  test("the 404 page is in Spanish", async ({ page }) => {
    const response = await page.goto("/es/no-such-page");
    expect(response?.status()).toBe(404);

    const main = page.getByRole("main");
    await expect(main.getByRole("heading", { level: 1, name: "Página no encontrada" })).toBeVisible();
    await expect(main.getByText("Esta página no existe o se ha movido.")).toBeVisible();
    await expect(main.getByRole("link", { name: "Volver al inicio" })).toHaveAttribute("href", "/es");
    await expect(main.getByRole("link", { name: "Explorar las cartas" })).toHaveAttribute("href", "/es/cards");
  });
});
