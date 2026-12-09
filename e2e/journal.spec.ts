import { test, expect } from "./fixtures";

// Signed-out visitors to the journal stay on the page they asked for and are
// asked to sign in there (signing in from it is covered in e2e/signed-in/).
const ENTRY = "/journal/00000000-0000-4000-8000-000000000000";

for (const path of ["/journal", ENTRY]) {
  test(`signed out, ${path} asks to sign in instead of redirecting`, async ({ page }) => {
    await page.goto(path);
    await expect(page).toHaveURL(new RegExp(`${path}$`));

    const main = page.getByRole("main");
    await expect(main.getByRole("heading", { level: 1, name: "Your journal" })).toBeVisible();
    await expect(main.getByText("Sign in to see your journal.")).toBeVisible();

    await main.getByRole("button", { name: "Sign in", exact: true }).click();
    await expect(page.getByRole("dialog")).toBeVisible();
  });
}

test.describe("Spanish browser", () => {
  test.use({ locale: "es-ES" });

  test("the sign-in prompt is in Spanish", async ({ page }) => {
    await page.goto("/es/journal");
    await expect(page).toHaveURL(/\/es\/journal$/);
    const main = page.getByRole("main");
    await expect(main.getByRole("heading", { level: 1, name: "Tu diario" })).toBeVisible();
    await expect(main.getByText("Inicia sesión para ver tu diario.")).toBeVisible();
    await expect(main.getByRole("button", { name: "Iniciar sesión", exact: true })).toBeVisible();
  });
});
