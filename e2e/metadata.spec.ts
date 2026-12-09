import type { Page } from "@playwright/test";
import { test, expect } from "./fixtures";
import { switchLanguage } from "./helpers";

/** Page titles in English. */
const TITLES: [path: string, title: string][] = [
  ["/", "Veyra — Tarot for self-reflection"],
  ["/reading", "Your reading · Veyra"],
  ["/learn", "Learn · Veyra"],
  ["/learn/what-tarot-is", "What tarot is, and isn't · Learn · Veyra"],
  ["/cards", "The cards · Veyra"],
  ["/cards/the-fool", "The Fool · The cards · Veyra"],
  ["/cards/the-magician", "The Magician · The cards · Veyra"],
  ["/feedback", "Feedback · Veyra"],
  ["/privacy", "Privacy · Veyra"],
  // Signed out, the journal pages show a sign-in prompt under their own titles.
  ["/journal", "Journal · Veyra"],
  ["/journal/00000000-0000-4000-8000-000000000000", "Journal entry · Veyra"],
  // Signed out, the reset page says the link is invalid or expired.
  ["/auth/reset-password", "Reset password · Veyra"],
  ["/no-such-page", "Page not found · Veyra"],
  ["/cards/no-such-card", "Card not found · Veyra"],
  ["/learn/no-such-lesson", "Lesson not found · Veyra"],
];

test("each page has its own title", async ({ page }) => {
  for (const [path, title] of TITLES) {
    await page.goto(path);
    await expect(page, path).toHaveTitle(title);
    await expect(page.locator("title"), `${path} has one <title>`).toHaveCount(1);
  }
  expect(new Set(TITLES.map(([, title]) => title)).size).toBe(TITLES.length);
});

test("page titles follow the chosen language", async ({ page }) => {
  await page.goto("/");
  await switchLanguage(page, "es");
  await expect(page).toHaveURL(/\/es$/);
  for (const [path, title] of [
    ["/es/reading", "Tu lectura · Veyra"],
    ["/es/journal", "Diario · Veyra"],
    ["/es/privacy", "Privacidad · Veyra"],
    ["/es/no-such-page", "Página no encontrada · Veyra"],
    ["/es/cards/no-such-card", "Carta no encontrada · Veyra"],
  ]) {
    await page.goto(path);
    await expect(page, path).toHaveTitle(title);
  }
});

test("the server doesn't name its framework", async ({ request }) => {
  expect((await request.get("/")).headers()["x-powered-by"]).toBeUndefined();
});

test("the password reset page is not indexed", async ({ page }) => {
  await page.goto("/auth/reset-password");
  await expect(page.locator('meta[name="robots"]')).toHaveAttribute("content", /noindex/);
});

test("every page has a description", async ({ page }) => {
  for (const [path] of TITLES) {
    await page.goto(path);
    await expect(page.locator('meta[name="description"]'), path).toHaveAttribute("content", /\S/);
  }
});

test("the favicon, apple touch icon, manifest and manifest icons load", async ({ page, request }) => {
  const notFound: string[] = [];
  page.on("response", (response) => {
    if (response.status() === 404) {
      notFound.push(response.url());
    }
  });
  await page.goto("/");

  const hrefs = (selector: string) =>
    page.locator(selector).evaluateAll((links) => links.map((link) => (link as HTMLLinkElement).href));

  const icons = await hrefs('link[rel="icon"], link[rel="shortcut icon"]');
  const appleIcons = await hrefs('link[rel="apple-touch-icon"]');
  const [manifestUrl, ...extraManifests] = await hrefs('link[rel="manifest"]');
  expect(icons.length, "favicon links").toBeGreaterThanOrEqual(2);
  expect(appleIcons).toHaveLength(1);
  expect(manifestUrl, "manifest link").toBeTruthy();
  expect(extraManifests).toHaveLength(0);

  for (const url of [...icons, ...appleIcons]) {
    const response = await request.get(url);
    expect(response.status(), url).toBe(200);
    expect(response.headers()["content-type"], url).toMatch(/^image\/(png|svg\+xml|x-icon|vnd\.microsoft\.icon)/);
  }

  const manifestResponse = await request.get(manifestUrl);
  expect(manifestResponse.status()).toBe(200);
  expect(manifestResponse.headers()["content-type"]).toMatch(/^application\/(manifest\+)?json/);
  const manifest = await manifestResponse.json();
  expect(manifest).toMatchObject({
    name: "Veyra — Tarot for self-reflection",
    short_name: "Veyra",
    start_url: "/",
    display: "standalone",
    background_color: "#0D0D0F",
    theme_color: "#0D0D0F",
  });
  const purposes = new Set<string>();
  for (const icon of manifest.icons as { src: string; sizes: string; type: string; purpose: string }[]) {
    purposes.add(`${icon.sizes} ${icon.purpose}`);
    const response = await request.get(new URL(icon.src, manifestUrl).href);
    expect(response.status(), icon.src).toBe(200);
    expect(response.headers()["content-type"], icon.src).toBe(icon.type);
  }
  expect([...purposes].sort()).toEqual(["192x192 any", "192x192 maskable", "512x512 any", "512x512 maskable"]);

  expect(notFound, "no 404s while loading home").toEqual([]);
});

test("the Open Graph image is a 1200x630 PNG", async ({ page, request }) => {
  await page.goto("/");
  const ogImage = await page.locator('meta[property="og:image"]').getAttribute("content");
  expect(ogImage, "og:image").toBeTruthy();
  await expect(page.locator('meta[name="twitter:image"]')).toHaveAttribute("content", ogImage!);

  const url = new URL(ogImage!);
  const response = await request.get(url.pathname + url.search);
  expect(response.status()).toBe(200);
  expect(response.headers()["content-type"]).toBe("image/png");
  // PNG signature, then the IHDR chunk holds the width and height.
  const png = await response.body();
  expect(png.subarray(1, 4).toString("ascii")).toBe("PNG");
  expect([png.readUInt32BE(16), png.readUInt32BE(20)]).toEqual([1200, 630]);
});

for (const path of ["/privacy", "/cards", "/cards/the-fool", "/learn", "/learn/what-tarot-is"]) {
  test(`${path} has a share image for Open Graph and Twitter`, async ({ page, request }) => {
    await page.goto(path);
    const ogImage = await page.locator('meta[property="og:image"]').getAttribute("content");
    expect(ogImage, "og:image").toBeTruthy();
    await expect(page.locator('meta[name="twitter:image"]')).toHaveAttribute("content", ogImage!);
    await expect(page.locator('meta[property="og:image:alt"]')).toHaveAttribute("content", "Veyra");
    const url = new URL(ogImage!);
    const response = await request.get(url.pathname + url.search);
    expect(response.status()).toBe(200);
    expect(response.headers()["content-type"]).toBe("image/png");
  });
}

test("the old /the-tarot URLs redirect permanently to /cards", async ({ request }) => {
  for (const [from, to] of [
    ["/the-tarot", "/cards"],
    ["/the-tarot?q=fool", "/cards?q=fool"],
    ["/the-tarot/the-fool", "/cards/the-fool"],
    ["/the-tarot/the-fool/opengraph-image", "/cards/the-fool/opengraph-image"],
  ]) {
    const response = await request.get(from, { maxRedirects: 0 });
    expect(response.status(), from).toBe(308);
    expect(response.headers()["location"], from).toBe(to);
  }
});

const CANONICALS = ["/", "/cards", "/cards/the-fool", "/learn", "/learn/what-tarot-is"];

test("key pages have an absolute canonical URL without a query string", async ({ page }) => {
  for (const path of CANONICALS) {
    // The query string must not leak into the canonical URL.
    await page.goto(`${path}?q=fool`);
    const href = await page.locator('link[rel="canonical"]').getAttribute("href");
    expect(href, path).toMatch(/^https?:\/\//);
    const url = new URL(href!);
    expect(url.pathname, path).toBe(path);
    expect(url.search, path).toBe("");
  }
});

/** The parsed JSON-LD blocks of the current page. */
async function jsonLd(page: Page): Promise<Record<string, unknown>[]> {
  const blocks = await page.locator('script[type="application/ld+json"]').allTextContents();
  return blocks.map((block) => JSON.parse(block));
}

test("the home page describes the site as a WebSite", async ({ page }) => {
  await page.goto("/");
  const [site, ...rest] = await jsonLd(page);
  expect(rest).toEqual([]);
  expect(site).toMatchObject({ "@context": "https://schema.org", "@type": "WebSite", name: "Veyra" });
  expect(site.url).toMatch(/^https?:\/\//);
});

test("a lesson has Article and breadcrumb data", async ({ page }) => {
  await page.goto("/learn/what-tarot-is");
  const data = await jsonLd(page);
  expect(data.map((d) => d["@type"])).toEqual(["Article", "BreadcrumbList"]);
  expect(data[0]).toMatchObject({ headline: "What tarot is, and isn't", inLanguage: "en" });
  const items = data[1].itemListElement as { position: number; name: string; item: string }[];
  expect(items.map((i) => i.position)).toEqual([1, 2, 3]);
  expect(items.map((i) => new URL(i.item).pathname)).toEqual(["/", "/learn", "/learn/what-tarot-is"]);
});

test("a card has breadcrumb data", async ({ page }) => {
  await page.goto("/cards/the-fool");
  const data = await jsonLd(page);
  expect(data.map((d) => d["@type"])).toEqual(["BreadcrumbList"]);
  const items = data[0].itemListElement as { name: string; item: string }[];
  expect(items.map((i) => new URL(i.item).pathname)).toEqual(["/", "/cards", "/cards/the-fool"]);
  expect(items[2].name).toBe("The Fool");
});
