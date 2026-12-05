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
  await expect(page.getByRole("heading", { name: "¿Cómo quieres empezar?" })).toBeVisible();

  await switchLanguage(page, "en");
  await expect(page.getByRole("heading", { name: "How would you like to begin?" })).toBeVisible();
});

test("the header, the page language and the sign-in window follow Spanish", async ({ page }) => {
  await page.goto("/the-tarot");
  await expect(page.locator("html")).toHaveAttribute("lang", "en");
  await expect(page.getByRole("button", { name: "Sign in", exact: true })).toBeVisible();

  await switchLanguage(page, "es");
  await expect(page.locator("html")).toHaveAttribute("lang", "es");
  await expect(page.getByRole("link", { name: "Veyra — volver al inicio" })).toBeVisible();
  await page.getByRole("button", { name: "Iniciar sesión", exact: true }).click();

  const dialog = page.getByRole("dialog", { name: "Guarda tu lectura" });
  await expect(dialog).toBeVisible();
  await expect(dialog.getByText("Crea una cuenta gratis para empezar tu diario")).toBeVisible();
  await expect(dialog.getByRole("button", { name: "Continuar con Google" })).toBeVisible();
  await expect(dialog.getByRole("textbox", { name: "Correo electrónico" })).toBeVisible();
  await expect(dialog.getByPlaceholder("Contraseña")).toBeVisible();
  await expect(dialog.getByRole("button", { name: "Cerrar" })).toBeVisible();

  // The Sign In tab switches the title and the submit button.
  await expect(dialog.locator('button[type="submit"]')).toHaveText("Crear cuenta");
  await dialog.getByRole("button", { name: "Iniciar sesión", exact: true }).click();
  const signInDialog = page.getByRole("dialog", { name: "Hola de nuevo" });
  await expect(signInDialog).toBeVisible();
  await expect(signInDialog.getByText("Inicia sesión para acceder a tu diario")).toBeVisible();
  await expect(signInDialog.locator('button[type="submit"]')).toHaveText("Iniciar sesión");

  await page.keyboard.press("Escape");
  await expect(page.getByRole("dialog")).toBeHidden();
  await switchLanguage(page, "en");
  await expect(page.locator("html")).toHaveAttribute("lang", "en");
  await expect(page.getByRole("button", { name: "Sign in", exact: true })).toBeVisible();
});

test.describe("browser language", () => {
  test.use({ locale: "es-ES" });

  test("a Spanish browser gets the Spanish UI by default", async ({ page }) => {
    await page.goto("/");
    await expect(page.getByText("Un espejo del presente")).toBeVisible();
  });
});
