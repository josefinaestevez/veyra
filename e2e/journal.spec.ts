import { test, expect } from "./fixtures";

// Signed-out visitors to the journal are sent to the sign-in page in the same
// language, which returns them afterwards (#211). Signing in from it is covered
// in e2e/signed-in/.
const ENTRY = "/journal/00000000-0000-4000-8000-000000000000";

for (const path of ["/journal", `${ENTRY}?x=1`]) {
  test(`signed out, ${path} redirects to the sign-in page`, async ({ page }) => {
    await page.goto(path);
    await expect(page).toHaveURL((url) => url.pathname === "/sign-in" && url.searchParams.get("next") === path);

    const main = page.getByRole("main");
    await expect(main.getByRole("heading", { level: 1, name: "Welcome back" })).toBeVisible();
    await expect(main.getByRole("textbox", { name: "Email" })).toBeVisible();
    await expect(main.getByRole("button", { name: "Continue with Google" })).toBeVisible();
    await expect(main.getByRole("button", { name: "Continue with Apple" })).toBeVisible();
    // A page, not the sign-in window.
    await expect(page.getByRole("dialog")).toHaveCount(0);
  });
}

test("a failed sign-in back on the sign-in page says so", async ({ page }) => {
  await page.goto("/sign-in?next=%2Fjournal&auth_error=1");
  await expect(page.getByRole("main").getByRole("alert")).toHaveText("We couldn't sign you in. Please try again.");
});

test.describe("Spanish browser", () => {
  test.use({ locale: "es-ES" });

  for (const path of ["/es/journal", `/es${ENTRY}`]) {
    test(`signed out, ${path} redirects to the Spanish sign-in page`, async ({ page }) => {
      await page.goto(path);
      await expect(page).toHaveURL((url) => url.pathname === "/es/sign-in" && url.searchParams.get("next") === path);
      const main = page.getByRole("main");
      await expect(main.getByRole("heading", { level: 1, name: "Hola de nuevo" })).toBeVisible();
      await expect(main.getByRole("button", { name: "Continuar con Google" })).toBeVisible();
      await expect(main.getByRole("button", { name: "Continuar con Apple" })).toBeVisible();
    });
  }
});
