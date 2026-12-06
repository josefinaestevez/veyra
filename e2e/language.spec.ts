import { test, expect } from "./fixtures";
import { switchLanguage } from "./helpers";

const SPANISH_TITLE = "Veyra — Tarot para la autorreflexión";

test.describe("a Spanish browser, before any script runs", () => {
  test.use({ locale: "es-ES", javaScriptEnabled: false });

  test("the server renders Spanish: lang, title and text", async ({ page }) => {
    await page.goto("/");
    await expect(page.locator("html")).toHaveAttribute("lang", "es");
    await expect(page).toHaveTitle(SPANISH_TITLE);
    await expect(page.getByRole("link", { name: "Iniciar lectura" }).first()).toBeVisible();
  });
});

test.describe("an English browser", () => {
  test("is served English", async ({ page }) => {
    await page.goto("/");
    await expect(page.locator("html")).toHaveAttribute("lang", "en");
    await expect(page).toHaveTitle("Veyra — Tarot for Self-Reflection");
  });
});

test.describe("the saved choice", () => {
  test.use({ locale: "es-ES" });

  test("wins over the browser's language", async ({ page, context, baseURL }) => {
    await context.addCookies([{ name: "veyra-language", value: "en", url: baseURL! }]);
    await page.goto("/");
    await expect(page.locator("html")).toHaveAttribute("lang", "en");
  });

  test("is saved when the language is switched, and kept after a reload", async ({ page, context }) => {
    await page.goto("/");
    await expect(page.locator("html")).toHaveAttribute("lang", "es");
    await switchLanguage(page, "en");
    await expect(page.locator("html")).toHaveAttribute("lang", "en");
    await expect(page).toHaveTitle("Veyra — Tarot for Self-Reflection");
    expect((await context.cookies()).find((cookie) => cookie.name === "veyra-language")?.value).toBe("en");

    await page.reload();
    await expect(page.locator("html")).toHaveAttribute("lang", "en");
    await expect(page).toHaveTitle("Veyra — Tarot for Self-Reflection");
  });

  test("carries over a choice saved in localStorage before the cookie existed", async ({ page, context }) => {
    await page.addInitScript(() => localStorage.setItem("veyra-language", "en"));
    await page.goto("/");
    await expect(page.locator("html")).toHaveAttribute("lang", "en");
    await expect(page).toHaveTitle("Veyra — Tarot for Self-Reflection");
    expect((await context.cookies()).find((cookie) => cookie.name === "veyra-language")?.value).toBe("en");
  });
});
