import { test, expect } from "./fixtures";
import { switchLanguage } from "./helpers";
import { cardKeywords, cardName, getCard } from "@/lib/cards";
import { cardDescription } from "@/lib/cardDescriptions";

const fool = getCard("the-fool")!;

const SPANISH_TITLE = "Veyra — Tarot para la autorreflexión";

test.describe("a Spanish browser, before any script runs", () => {
  test.use({ locale: "es-ES", javaScriptEnabled: false });

  test("the server renders Spanish: lang, title and text", async ({ page }) => {
    await page.goto("/");
    await expect(page.locator("html")).toHaveAttribute("lang", "es");
    await expect(page).toHaveTitle(SPANISH_TITLE);
    await expect(page.getByRole("link", { name: "Iniciar lectura" }).first()).toBeVisible();
  });

  test("card pages are translated on the server", async ({ page }) => {
    await page.goto("/the-tarot/the-fool");
    await expect(page.getByRole("heading", { level: 1 })).toHaveText(cardName(fool, "es"));
    await expect(page.getByText(cardDescription(fool).es)).toBeVisible();
    await expect(page.getByText(cardKeywords(fool, "es")[0], { exact: true })).toBeVisible();
  });
});

test.describe("an English browser", () => {
  test("is served English", async ({ page }) => {
    await page.goto("/");
    await expect(page.locator("html")).toHaveAttribute("lang", "en");
    await expect(page).toHaveTitle("Veyra — Tarot for self-reflection");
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
    await expect(page).toHaveTitle("Veyra — Tarot for self-reflection");
    expect((await context.cookies()).find((cookie) => cookie.name === "veyra-language")?.value).toBe("en");

    await page.reload();
    await expect(page.locator("html")).toHaveAttribute("lang", "en");
    await expect(page).toHaveTitle("Veyra — Tarot for self-reflection");
  });

  test("a card page follows a language switch", async ({ page }) => {
    await page.goto("/the-tarot/the-fool");
    await expect(page.getByRole("heading", { level: 1 })).toHaveText(cardName(fool, "es"));
    await expect(page).toHaveTitle(`${cardName(fool, "es")} · Las cartas · Veyra`);
    await switchLanguage(page, "en");
    // Server-rendered text and client components switch together.
    await expect(page.getByRole("heading", { level: 1 })).toHaveText(cardName(fool, "en"));
    await expect(page.getByText(cardDescription(fool).en)).toBeVisible();
    await expect(page.getByRole("img", { name: cardName(fool, "en") })).toBeVisible();
    await expect(page.getByRole("banner").getByRole("button", { name: "Sign in", exact: true })).toBeVisible();
    await expect(page).toHaveTitle(`${cardName(fool, "en")} · The cards · Veyra`);
  });

  test("a navigation after a switch in another window renders the whole page in the new language", async ({
    page,
    context,
    baseURL,
  }) => {
    await page.goto("/the-tarot/the-fool");
    await expect(page.getByRole("heading", { level: 1 })).toHaveText(cardName(fool, "es"));

    // Another visible window switched: no visibilitychange here.
    await context.addCookies([{ name: "veyra-language", value: "en", url: baseURL! }]);
    await page.getByRole("link", { name: /→$/ }).click();

    await expect(page).toHaveURL(/\/the-tarot\/the-magician$/);
    await expect(page.getByRole("heading", { level: 1 })).toHaveText(cardName(getCard("the-magician")!, "en"));
    await expect(page.getByRole("banner").getByRole("button", { name: "Sign in", exact: true })).toBeVisible();
  });

  test("a tab catches up with a language chosen in another tab", async ({ page, context, baseURL }) => {
    await page.goto("/the-tarot/the-fool");
    await expect(page.getByRole("heading", { level: 1 })).toHaveText(cardName(fool, "es"));

    await context.addCookies([{ name: "veyra-language", value: "en", url: baseURL! }]);
    await page.evaluate(() => document.dispatchEvent(new Event("visibilitychange")));

    await expect(page.getByRole("heading", { level: 1 })).toHaveText(cardName(fool, "en"));
    await expect(page.getByRole("banner").getByRole("button", { name: "Sign in", exact: true })).toBeVisible();
  });

  test("carries over a choice saved in localStorage before the cookie existed", async ({ page, context }) => {
    await page.addInitScript(() => localStorage.setItem("veyra-language", "en"));
    await page.goto("/");
    await expect(page.locator("html")).toHaveAttribute("lang", "en");
    await expect(page).toHaveTitle("Veyra — Tarot for self-reflection");
    expect((await context.cookies()).find((cookie) => cookie.name === "veyra-language")?.value).toBe("en");
  });
});
