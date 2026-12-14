import type { Page } from "@playwright/test";
import { test, expect } from "./fixtures";
import { switchLanguage } from "./helpers";

/** Page titles in English. */
const TITLES: [path: string, title: string][] = [
  ["/", "Lucero Tarot — Tarot for reflection"],
  ["/reading", "Your reading · Lucero Tarot"],
  ["/learn", "Learn · Lucero Tarot"],
  ["/learn/what-tarot-is", "What tarot is, and isn't · Learn · Lucero Tarot"],
  ["/cards", "The cards · Lucero Tarot"],
  ["/cards/the-fool", "The Fool · The cards · Lucero Tarot"],
  ["/cards/the-magician", "The Magician · The cards · Lucero Tarot"],
  ["/feedback", "Feedback · Lucero Tarot"],
  ["/privacy", "Privacy · Lucero Tarot"],
  // Signed out, the journal pages redirect here (#211); their own titles are checked in e2e/signed-in/.
  ["/sign-in", "Sign in · Lucero Tarot"],
  // Signed out, the reset page says the link is invalid or expired.
  ["/auth/reset-password", "Reset password · Lucero Tarot"],
  ["/no-such-page", "Page not found · Lucero Tarot"],
  ["/cards/no-such-card", "Card not found · Lucero Tarot"],
  ["/learn/no-such-lesson", "Lesson not found · Lucero Tarot"],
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
    ["/es/reading", "Tu lectura · Lucero Tarot"],
    ["/es/sign-in", "Iniciar sesión · Lucero Tarot"],
    ["/es/privacy", "Privacidad · Lucero Tarot"],
    ["/es/no-such-page", "Página no encontrada · Lucero Tarot"],
    ["/es/cards/no-such-card", "Carta no encontrada · Lucero Tarot"],
  ]) {
    await page.goto(path);
    await expect(page, path).toHaveTitle(title);
  }
});

test("the server doesn't name its framework", async ({ request }) => {
  expect((await request.get("/")).headers()["x-powered-by"]).toBeUndefined();
});

test("the password reset, sign-in, reading and feedback pages are not indexed", async ({ page }) => {
  for (const path of ["/auth/reset-password", "/sign-in", "/reading", "/es/reading", "/feedback", "/es/feedback"]) {
    await page.goto(path);
    await expect(page.locator('meta[name="robots"]'), path).toHaveAttribute("content", /noindex/);
  }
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
    name: "Lucero Tarot — Tarot for reflection",
    short_name: "Lucero Tarot",
    start_url: "/",
    display: "standalone",
    background_color: "#0E1116",
    theme_color: "#0E1116",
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
    await expect(page.locator('meta[property="og:image:alt"]')).toHaveAttribute("content", "Lucero Tarot");
    const url = new URL(ogImage!);
    // One static image for every page, not one rendered per route (#216).
    expect(url.pathname).toBe("/opengraph-image");
    await expect(page.locator('meta[name="twitter:card"]')).toHaveAttribute("content", "summary_large_image");
    const response = await request.get(url.pathname + url.search);
    expect(response.status()).toBe(200);
    expect(response.headers()["content-type"]).toBe("image/png");
  });
}

test("the old per-page share images redirect permanently to the one image", async ({ request }) => {
  for (const from of [
    "/cards/the-fool/opengraph-image",
    "/learn/what-tarot-is/opengraph-image",
    "/privacy/opengraph-image",
  ]) {
    const response = await request.get(from, { maxRedirects: 0 });
    expect(response.status(), from).toBe(308);
    expect(response.headers()["location"], from).toBe("/opengraph-image");
  }
});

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

test("the old Spanish /es/the-tarot URLs redirect permanently to /es/cards", async ({ request }) => {
  for (const [from, to] of [
    ["/es/the-tarot", "/es/cards"],
    ["/es/the-tarot?q=fool", "/es/cards?q=fool"],
    ["/es/the-tarot/the-fool", "/es/cards/the-fool"],
    ["/es/the-tarot/the-fool/opengraph-image", "/es/cards/the-fool/opengraph-image"],
  ]) {
    const response = await request.get(from, { maxRedirects: 0 });
    expect(response.status(), from).toBe(308);
    expect(response.headers()["location"], from).toBe(to);
  }
});

const CANONICALS = ["/", "/cards", "/cards/the-fool", "/learn", "/learn/what-tarot-is", "/privacy"];

/** The path of an absolute URL, with a lone "/" for the home page. */
const pathOf = (href: string | null) => {
  expect(href).toMatch(/^https?:\/\//);
  const url = new URL(href!);
  expect(url.search).toBe("");
  return url.pathname;
};

test("key pages have an absolute canonical URL without a query string, per language", async ({ page }) => {
  for (const path of CANONICALS) {
    for (const prefix of ["", "/es"]) {
      // The query string must not leak into the canonical URL.
      const visited = prefix ? (path === "/" ? "/es" : `/es${path}`) : path;
      await page.goto(`${visited}?q=fool`);
      const href = await page.locator('link[rel="canonical"]').getAttribute("href");
      expect(pathOf(href), visited).toBe(visited);
      await expect(page.locator('link[rel="canonical"]'), visited).toHaveCount(1);
      await expect(page.locator('meta[property="og:url"]'), visited).toHaveAttribute("content", href!);
      await expect(page.locator('meta[property="og:locale"]'), visited).toHaveAttribute(
        "content",
        prefix ? "es_ES" : "en_US"
      );
    }
  }
});

test("key pages link both languages and x-default as alternates, from either language", async ({ page }) => {
  for (const path of CANONICALS) {
    for (const visited of [path, path === "/" ? "/es" : `/es${path}`]) {
      await page.goto(visited);
      const alternates = await page
        .locator('link[rel="alternate"][hreflang]')
        .evaluateAll((links) =>
          Object.fromEntries(links.map((l) => [l.getAttribute("hreflang"), l.getAttribute("href")]))
        );
      expect(Object.keys(alternates).sort(), visited).toEqual(["en", "es", "x-default"]);
      expect(pathOf(alternates.en), visited).toBe(path);
      expect(pathOf(alternates.es), visited).toBe(path === "/" ? "/es" : `/es${path}`);
      expect(alternates["x-default"], visited).toBe(alternates.en);
    }
  }
});

/** The parsed JSON-LD blocks of the current page. */
async function jsonLd(page: Page): Promise<Record<string, unknown>[]> {
  const blocks = await page.locator('script[type="application/ld+json"]').allTextContents();
  return blocks.map((block) => JSON.parse(block));
}

test("the home page describes the site as a WebSite and an Organization, in each language", async ({ page }) => {
  for (const [path, language] of [
    ["/", "en"],
    ["/es", "es"],
  ]) {
    await page.goto(path);
    const [site, organization, ...rest] = await jsonLd(page);
    expect(rest).toEqual([]);
    expect(site).toMatchObject({
      "@context": "https://schema.org",
      "@type": "WebSite",
      name: "Lucero Tarot",
      alternateName: ["Lucero"],
      inLanguage: language,
    });
    expect(organization).toMatchObject({ "@type": "Organization", name: "Lucero Tarot" });
    expect(new URL(organization.logo as string).pathname).toBe("/icons/icon-512.png");
    expect(pathOf(site.url as string), path).toBe(path);
  }
});

test("a lesson has Article and breadcrumb data with localized URLs", async ({ page }) => {
  await page.goto("/learn/what-tarot-is");
  let data = await jsonLd(page);
  expect(data.map((d) => d["@type"])).toEqual(["Article", "BreadcrumbList"]);
  expect(data[0]).toMatchObject({ headline: "What tarot is, and isn't", inLanguage: "en" });
  expect(pathOf(data[0].url as string)).toBe("/learn/what-tarot-is");
  expect(pathOf(data[0].mainEntityOfPage as string)).toBe("/learn/what-tarot-is");
  expect((data[0].image as string[]).map((url) => new URL(url).pathname)).toEqual([
    "/opengraph-image",
    "/icons/icon-512.png",
  ]);
  let items = data[1].itemListElement as { position: number; name: string; item: string }[];
  expect(items.map((i) => i.position)).toEqual([1, 2, 3]);
  expect(items.map((i) => pathOf(i.item))).toEqual(["/", "/learn", "/learn/what-tarot-is"]);

  await page.goto("/es/learn/what-tarot-is");
  data = await jsonLd(page);
  expect(data[0]).toMatchObject({ inLanguage: "es" });
  expect(pathOf(data[0].url as string)).toBe("/es/learn/what-tarot-is");
  expect(pathOf(data[0].mainEntityOfPage as string)).toBe("/es/learn/what-tarot-is");
  items = data[1].itemListElement as typeof items;
  expect(items.map((i) => pathOf(i.item))).toEqual(["/es", "/es/learn", "/es/learn/what-tarot-is"]);
});

test("a card has breadcrumb data with localized URLs", async ({ page }) => {
  await page.goto("/cards/the-fool");
  let data = await jsonLd(page);
  expect(data.map((d) => d["@type"])).toEqual(["BreadcrumbList"]);
  let items = data[0].itemListElement as { name: string; item: string }[];
  expect(items.map((i) => pathOf(i.item))).toEqual(["/", "/cards", "/cards/the-fool"]);
  expect(items[2].name).toBe("The Fool");

  await page.goto("/es/cards/the-fool");
  data = await jsonLd(page);
  items = data[0].itemListElement as typeof items;
  expect(items.map((i) => pathOf(i.item))).toEqual(["/es", "/es/cards", "/es/cards/the-fool"]);
});

test("the sitemap lists both languages of every page, each with alternates", async ({ request }) => {
  const response = await request.get("/sitemap.xml");
  expect(response.status()).toBe(200);
  const xml = await response.text();
  const urls = [...xml.matchAll(/<url>([\s\S]*?)<\/url>/g)].map((m) => m[1]);
  const locs = urls.map((u) => new URL(u.match(/<loc>(.*?)<\/loc>/)![1]).pathname);
  for (const path of ["/", "/cards", "/learn", "/privacy", "/cards/the-fool", "/learn/what-tarot-is"]) {
    const es = path === "/" ? "/es" : `/es${path}`;
    expect(locs, path).toContain(path);
    expect(locs, es).toContain(es);
  }
  expect(new Set(locs).size, "no duplicates").toBe(locs.length);
  expect(locs.filter((l) => l === "/es" || l.startsWith("/es/")).length * 2).toBe(locs.length);
  for (const entry of urls) {
    const alternates = Object.fromEntries(
      [...entry.matchAll(/<xhtml:link rel="alternate" hreflang="([^"]+)" href="([^"]+)"/g)].map((m) => [
        m[1],
        new URL(m[2]).pathname,
      ])
    );
    expect(Object.keys(alternates).sort(), entry).toEqual(["en", "es", "x-default"]);
    const own = new URL(entry.match(/<loc>(.*?)<\/loc>/)![1]).pathname;
    expect([alternates.en, alternates.es], entry).toContain(own);
    expect(alternates["x-default"]).toBe(alternates.en);
    expect(alternates.es).toBe(alternates.en === "/" ? "/es" : `/es${alternates.en}`);
  }
});

test("robots.txt allows the same paths under /es and blocks only the API", async ({ request }) => {
  const text = await (await request.get("/robots.txt")).text();
  const lines = text.split("\n").map((l) => l.trim());
  for (const path of ["/", "/es", "/cards", "/es/cards", "/learn", "/es/learn"]) {
    expect(lines, path).toContain(`Allow: ${path}`);
  }
  expect(lines.filter((l) => l.startsWith("Disallow:"))).toEqual(["Disallow: /api/"]);
  expect(lines.some((l) => l.startsWith("Sitemap: "))).toBe(true);
});
