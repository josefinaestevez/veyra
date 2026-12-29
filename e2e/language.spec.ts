import type { BrowserContext } from "@playwright/test";
import { test, expect } from "./fixtures";
import { switchLanguage } from "./helpers";
import { cardKeywords, cardName, getCard } from "@/lib/cards";
import { cardDescription } from "@/lib/cardDescriptions";

const fool = getCard("the-fool")!;

const SPANISH_TITLE = "Lucero Tarot — Tarot para reflexionar";
const ENGLISH_TITLE = "Lucero Tarot — Tarot for reflection";

const languageCookie = async (context: BrowserContext) =>
  (await context.cookies()).find((cookie) => cookie.name === "veyra-language")?.value;

test.describe("Spanish pages live under /es, before any script runs", () => {
  test.use({ javaScriptEnabled: false });

  test("the server renders Spanish: lang, title and text, whatever the browser asks for", async ({ page }) => {
    await page.goto("/es");
    await expect(page.locator("html")).toHaveAttribute("lang", "es");
    await expect(page).toHaveTitle(SPANISH_TITLE);
    await expect(page.getByRole("link", { name: "Empezar una lectura" }).first()).toBeVisible();
  });

  test("card pages are translated on the server", async ({ page }) => {
    await page.goto("/es/cards/the-fool");
    await expect(page.getByRole("heading", { level: 1 })).toHaveText(cardName(fool, "es"));
    await expect(page.getByText(cardDescription(fool).es)).toBeVisible();
    await expect(page.getByText(cardKeywords(fool, "es")[0], { exact: true })).toBeVisible();
  });
});

test.describe("an English browser", () => {
  test("is served English at the unprefixed URL", async ({ page }) => {
    await page.goto("/");
    await expect(page.locator("html")).toHaveAttribute("lang", "en");
    await expect(page).toHaveTitle(ENGLISH_TITLE);
  });

  test("one URL is one language: /es is Spanish even with an English cookie", async ({ page, context, baseURL }) => {
    await context.addCookies([{ name: "veyra-language", value: "en", url: baseURL! }]);
    await page.goto("/es");
    await expect(page.locator("html")).toHaveAttribute("lang", "es");
  });
});

test.describe("/es pages", () => {
  test("/es/cards renders Spanish and keeps the /es prefix on its links", async ({ page }) => {
    await page.goto("/es/cards");
    await expect(page.locator("html")).toHaveAttribute("lang", "es");
    await expect(page).toHaveURL(/\/es\/cards$/);

    const cardLinks = page.getByRole("main").getByRole("link");
    await expect(cardLinks.first()).toHaveAttribute("href", /^\/es\/cards\/[a-z-]+$/);
    for (const link of await page.getByRole("link").all()) {
      const href = (await link.getAttribute("href")) ?? "";
      if (href.startsWith("/")) expect(href, `link ${href}`).toMatch(/^\/es(\/|$)/);
    }

    await cardLinks.first().click();
    await expect(page).toHaveURL(/\/es\/cards\/[a-z-]+$/);
    await expect(page.locator("html")).toHaveAttribute("lang", "es");
  });

  test("the header, home and footer links stay in Spanish", async ({ page }) => {
    await page.goto("/es");
    await page.getByRole("link", { name: "Empezar una lectura" }).first().click();
    await expect(page).toHaveURL(/\/es\/reading$/);
    await page.getByRole("contentinfo").getByRole("link", { name: "Feedback" }).click();
    await expect(page).toHaveURL(/\/es\/feedback$/);
    await page
      .getByRole("banner")
      .getByRole("link", { name: /Lucero/ })
      .click();
    await expect(page).toHaveURL(/\/es$/);
  });

  test("the header hides the link to the section you are in", async ({ page }) => {
    await page.goto("/es/cards/the-fool");
    const nav = page.getByRole("banner");
    await expect(nav.getByRole("link", { name: "Aprender" })).toBeVisible();
    await expect(nav.getByRole("link", { name: "Las cartas" })).toHaveCount(0);
  });

  test("the 404 page is in Spanish and links stay in /es", async ({ page }) => {
    await page.goto("/es/not-a-page");
    await expect(page.locator("html")).toHaveAttribute("lang", "es");
    await expect(page.getByRole("main").getByRole("link").first()).toHaveAttribute("href", /^\/es(\/|$)/);
  });
});

test.describe("the language switcher", () => {
  test("goes between /cards and /es/cards, keeping query and hash", async ({ page, context }) => {
    await page.goto("/cards?q=fool#top");
    await expect(page.locator("html")).toHaveAttribute("lang", "en");

    await switchLanguage(page, "es");
    await expect(page).toHaveURL(/\/es\/cards\?q=fool#top$/);
    await expect(page.locator("html")).toHaveAttribute("lang", "es");
    await expect(page).toHaveTitle(/Las cartas · Lucero Tarot$/);
    expect(await languageCookie(context)).toBe("es");

    await switchLanguage(page, "en");
    await expect(page).toHaveURL(/\/cards\?q=fool#top$/);
    await expect(page.locator("html")).toHaveAttribute("lang", "en");
    await expect(page).toHaveTitle(/The cards · Lucero Tarot$/);
    expect(await languageCookie(context)).toBe("en");
  });

  test("a card page follows a language switch, server text and client components together", async ({ page }) => {
    await page.goto("/es/cards/the-fool");
    await expect(page.getByRole("heading", { level: 1 })).toHaveText(cardName(fool, "es"));
    await expect(page).toHaveTitle(`${cardName(fool, "es")} · Las cartas · Lucero Tarot`);
    await switchLanguage(page, "en");
    await expect(page).toHaveURL(/\/cards\/the-fool$/);
    await expect(page.getByRole("heading", { level: 1 })).toHaveText(cardName(fool, "en"));
    await expect(page.getByText(cardDescription(fool).en)).toBeVisible();
    await expect(page.getByRole("img", { name: cardName(fool, "en") })).toBeVisible();
    await expect(page.getByRole("banner").getByRole("button", { name: "Sign in", exact: true })).toBeVisible();
    await expect(page).toHaveTitle(`${cardName(fool, "en")} · The cards · Lucero Tarot`);
  });

  test("the back button after a switch renders the page in the language of its URL", async ({ page }) => {
    await page.goto("/cards/the-fool");
    await switchLanguage(page, "es");
    await expect(page.getByRole("heading", { level: 1 })).toHaveText(cardName(fool, "es"));
    await page.goBack();
    await expect(page).toHaveURL(/\/cards\/the-fool$/);
    await expect(page.getByRole("heading", { level: 1 })).toHaveText(cardName(fool, "en"));
    await expect(page.getByRole("banner").getByRole("button", { name: "Sign in", exact: true })).toBeVisible();
  });

  test("keeps the choice after a reload", async ({ page }) => {
    await page.goto("/");
    await switchLanguage(page, "es");
    await expect(page).toHaveURL(/\/es$/);
    await page.reload();
    await expect(page.locator("html")).toHaveAttribute("lang", "es");
    await expect(page).toHaveTitle(SPANISH_TITLE);
  });
});

test.describe("the first-visit guess", () => {
  test.use({ locale: "es-ES" });

  test("sends a Spanish browser from / to /es, keeping path and query", async ({ page }) => {
    await page.goto("/");
    await expect(page).toHaveURL(/\/es$/);
    await expect(page.locator("html")).toHaveAttribute("lang", "es");
    await expect(page).toHaveTitle(SPANISH_TITLE);

    await page.goto("/cards/the-fool?x=1");
    await expect(page).toHaveURL(/\/es\/cards\/the-fool\?x=1$/);
    await expect(page.getByRole("heading", { level: 1 })).toHaveText(cardName(fool, "es"));
  });

  test("is a temporary redirect", async ({ request }) => {
    const response = await request.get("/cards", {
      headers: { "accept-language": "es-ES,es;q=0.9" },
      maxRedirects: 0,
    });
    expect(response.status()).toBe(307);
    expect(response.headers()["location"]).toMatch(/^(https?:\/\/[^/]+)?\/es\/cards$/);
  });

  test("does not happen after choosing English", async ({ page, context }) => {
    await page.goto("/");
    await expect(page).toHaveURL(/\/es$/);
    await switchLanguage(page, "en");
    await expect(page).toHaveURL(/\/$/);
    await expect(page.locator("html")).toHaveAttribute("lang", "en");
    expect(await languageCookie(context)).toBe("en");

    await page.goto("/");
    await expect(page).not.toHaveURL(/\/es/);
    await expect(page.locator("html")).toHaveAttribute("lang", "en");
    await page.goto("/cards");
    await expect(page).toHaveURL(/\/cards$/);
    await expect(page.locator("html")).toHaveAttribute("lang", "en");
  });

  test("a saved English choice wins over the browser's language", async ({ page, context, baseURL }) => {
    await context.addCookies([{ name: "veyra-language", value: "en", url: baseURL! }]);
    await page.goto("/");
    await expect(page).not.toHaveURL(/\/es/);
    await expect(page.locator("html")).toHaveAttribute("lang", "en");
  });

  test("carries over a choice saved in localStorage as the cookie, without leaving the opened URL", async ({
    page,
    context,
  }) => {
    await page.addInitScript(() => localStorage.setItem("veyra-language", "en"));
    await page.goto("/es/cards");
    await expect(page).toHaveURL(/\/es\/cards$/);
    await expect(page.locator("html")).toHaveAttribute("lang", "es");
    await expect.poll(() => languageCookie(context)).toBe("en");
  });
});

test.describe("routes that are not language pages", () => {
  test.use({ locale: "es-ES" });

  test("the API is never redirected or prefixed", async ({ request }) => {
    const response = await request.post("/api/reading", {
      headers: { "accept-language": "es" },
      data: {},
      maxRedirects: 0,
    });
    // Rejected by validation, not redirected.
    expect(response.status()).toBe(400);
  });

  test("/auth/callback is never redirected, and returns to the page in next", async ({ request }) => {
    const response = await request.get("/auth/callback?next=/es/journal", {
      headers: { "accept-language": "es" },
      maxRedirects: 0,
    });
    expect(response.status()).toBe(303);
    // No code: the failure page, in the language of next. For the journal
    // that is its sign-in page (#211). The Location is relative.
    expect(new URL(response.headers()["location"], response.url()).pathname).toBe("/es/sign-in");
  });

  test("a sign-in return to an /es page works", async ({ request }) => {
    const response = await request.get("/auth/callback?next=/es/reading?resume=abc", {
      maxRedirects: 0,
    });
    const location = new URL(response.headers()["location"], response.url());
    expect(location.pathname).toBe("/es/reading");
    expect(location.searchParams.get("auth_error")).toBe("1");
  });
});
