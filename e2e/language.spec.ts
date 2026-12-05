import { test, expect } from "./fixtures";
import { switchLanguage } from "./helpers";

test("home page renders and the language switch persists across pages and reloads", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("heading", { level: 1, name: "Veyra" })).toBeVisible();
  await expect(page.getByText("A mirror for the present")).toBeVisible();
  await expect(page.getByRole("link", { name: "Start your reading" })).toBeVisible();

  await switchLanguage(page, "es");
  await expect(page.getByText("Un espejo del presente")).toBeVisible();
  await expect(page.getByRole("link", { name: "Iniciar lectura" })).toBeVisible();

  await page.reload();
  await expect(page.getByText("Un espejo del presente")).toBeVisible();

  await page.getByRole("link", { name: "Iniciar lectura" }).click();
  await expect(page.getByRole("heading", { name: "¿Cómo querés empezar?" })).toBeVisible();

  await switchLanguage(page, "en");
  await expect(page.getByRole("heading", { name: "How would you like to begin?" })).toBeVisible();
});

test.describe("browser language", () => {
  test.use({ locale: "es-AR" });

  test("a Spanish browser gets the Spanish UI by default", async ({ page }) => {
    await page.goto("/");
    await expect(page.getByText("Un espejo del presente")).toBeVisible();
  });
});
