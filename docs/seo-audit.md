# SEO audit — 2026-12-14

Scope: the whole site, after the rename to Lucero Tarot (#250, #264). Checked against a local production build (`next build` + `next start`, Next.js 16.5.0) at commit `3d13e54`.

## 1. Snapshot

- **Stack**: Next.js 16 App Router on Vercel. Metadata through `generateMetadata` per route, a root `metadataBase`, file-based `robots.ts`, `sitemap.ts`, `manifest.ts`, `opengraph-image.tsx`, `icon.svg`, `apple-icon.png` and `favicon.ico`. Helpers in `src/lib/alternates.ts` build canonical, `hreflang`, Open Graph and Twitter fields for every public page. Spanish lives under `/es`, rewritten by `src/proxy.ts`.
- **Production URL**: `https://veyra-one.vercel.app` (`src/lib/site.ts:2`). The move to `lucerotarot.com` is tracked in #265 and is not a finding here.
- **Public pages** (×2 languages): `/`, `/cards`, 78 × `/cards/[id]`, `/learn`, the open lessons `/learn/[lesson]`, `/privacy`. Utility pages: `/reading`, `/feedback`. Private or auth: `/journal`, `/journal/[id]`, locked lessons, `/sign-in`, `/auth/*`, `/api/*`.
- **Impression**: the SEO groundwork is unusually complete for a portfolio app: canonical and `hreflang` on every indexable page, a 170-URL bilingual sitemap with alternates, real 404s, `noindex` on the signed-in pages, server-rendered content, JSON-LD on the home, card and lesson pages, and Lighthouse SEO 100 on every page checked. The rename went through titles, JSON-LD and the manifest cleanly. What is left is small and mostly about the rename and how the brand shows up in shares and results.
- **Top 3 limits**:
  1. The share image URL was not versioned after the rename, so links shared before today keep the old Veyra card on social sites (S1).
  2. `/reading` and `/feedback` are blocked in `robots.txt` instead of `noindex`, so Google can still list them as bare URLs (S2).
  3. The `WebSite` JSON-LD gives Google no alternate name or logo to pick the site name from, on a host that still says "veyra" (S3).

## 2. Checklist

| Area                         | Status | Note                                                                                                                                                                          |
| ---------------------------- | ------ | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 1. Crawlability              | 🟡     | `robots.txt` with `Sitemap:`; sitemap lists only canonical public pages with the production host. `/reading` and `/feedback` are disallowed rather than `noindex` (S2).        |
| 2. Per-page metadata         | 🟡     | Unique titles and descriptions, `metadataBase`, OG and Twitter with absolute 1200×630 images. Share image URL not re-versioned after the rename (S1); English-only image (S6). |
| 3. Canonical URLs/duplicates | 🟢     | Canonical on every indexable page; `/cards/` 308s to `/cards`; query strings canonicalize to the bare URL; `/the-tarot` 308s to `/cards`.                                    |
| 4. Structured data           | 🟡     | `WebSite`, `BreadcrumbList`, `Article` present and matching the page. Site name hints (S3) and Article `image` (S4) missing. External validators not reachable (see below).   |
| 5. Languages (i18n)          | 🟢     | `<html lang>` per URL, `/es` URLs, `hreflang` en/es/`x-default` in the head and the sitemap; the language follows the URL alone.                                              |
| 6. Indexable content         | 🟢     | Server-rendered, one `h1` per page, descriptive links, card images with `alt`.                                                                                                |
| 7. Page experience           | 🟢     | Lighthouse SEO 100 and performance 91–96 (below).                                                                                                                             |
| 8. Links and status codes    | 🟢     | Unknown routes and `/es/...` unknowns return 404 with a `noindex` not-found page; favicon, SVG icon, apple-touch-icon and manifest served; link check in CI (`links.yml`).    |
| 9. Search Console readiness  | 🟡     | Free-host domain until #265; no verification step or sitemap submission listed in #265 (S5).                                                                                  |

### Lighthouse (local production build, mobile, one run each)

| Page                    | SEO | Performance | LCP   | CLS   | TBT    |
| ----------------------- | --- | ----------- | ----- | ----- | ------ |
| `/`                     | 100 | 96          | 0.8 s | 0.003 | 230 ms |
| `/es/cards/the-fool`    | 100 | 96          | 0.8 s | 0     | 220 ms |
| `/learn/what-tarot-is`  | 100 | 96          | 0.8 s | 0     | 240 ms |
| `/cards`                | 100 | 91          | 0.9 s | 0     | 380 ms |

The only audit under 0.9 is Total Blocking Time (0.70 on `/cards`, 0.85–0.87 elsewhere), from hydration in a throttled run on a small container; not worth a finding now.

### What I could not check

- **Production** (`veyra-one.vercel.app`): this session's network blocks the host and the Vercel connector could not find the deployment, so status codes and headers are from the local build. `/sign-in`, `/journal` and `/auth/reset-password` answer 500 locally only because Supabase isn't configured there (#152); their `noindex` comes from the source (`src/app/sign-in/page.tsx:14`, `src/app/journal/page.tsx:20`, `src/app/journal/[id]/page.tsx:24`, `src/app/auth/reset-password/page.tsx:11`) and is covered by `e2e/signed-in/metadata.spec.ts`.
- **Schema validators** (Rich Results Test, Schema Markup Validator) aren't reachable from here; the JSON-LD was checked by hand against schema.org and Google's documentation.

## 3. Findings

| ID  | Area            | Finding                                                                   | Location                                                     | Severity | Effort |
| --- | --------------- | ------------------------------------------------------------------------- | ------------------------------------------------------------ | -------- | ------ |
| S1  | Metadata        | Share image URL still `?v=1` after the image changed with the rename      | `src/lib/alternates.ts:16`                                   | Med      | S      |
| S2  | Crawlability    | `/reading` and `/feedback` blocked in robots.txt instead of `noindex`     | `src/app/robots.ts:14`, `src/app/{reading,feedback}/layout.tsx:8` | Med      | S      |
| S3  | Structured data | `WebSite` JSON-LD has no `alternateName` or publisher logo for site names | `src/app/page.tsx:22`                                        | Low      | S      |
| S4  | Structured data | Lesson `Article` JSON-LD has no `image`                                    | `src/app/learn/[lesson]/page.tsx:88`                         | Low      | S      |
| S5  | Search Console  | #265 has no Search Console verification or sitemap submission step       | issue #265                                                   | Low      | S      |
| S6  | Metadata        | The one share image is in English on Spanish pages                        | `src/app/opengraph-image.tsx:95`, `:149`                     | Low      | M      |

## 4. Details

### S1. Share image URL not re-versioned after the rename

**Problem**: every page points `og:image` and `twitter:image` at `/opengraph-image?v=1` (`SHARE_IMAGE_VERSION = "1"`, `src/lib/alternates.ts:16`). The comment above it says to change the version whenever the picture changes; the rename to Lucero (#264) replaced the picture but kept `1`.

**Why it matters**: Facebook, LinkedIn, Slack, WhatsApp and X cache share images by URL. Anyone who shared or previewed a link before today (the portfolio link included) keeps seeing the old Veyra card until those caches expire, which can take weeks.

**Fix**:

```ts
// src/lib/alternates.ts
const SHARE_IMAGE_VERSION = "2"; // Lucero Tarot (#250)
```

After deploying, re-scrape the home page in the LinkedIn Post Inspector and the Facebook Sharing Debugger.

### S2. `/reading` and `/feedback` are disallowed instead of `noindex`

**Problem**: `robots.ts:14` disallows `/reading`, `/feedback` and their `/es` twins. The pages themselves have no `robots` metadata.

**Why it matters**: a robots.txt block stops crawling, not indexing. `/reading` is linked from the home page (`src/components/home/HomeContent.tsx`) and from lesson pages, so Google can still list it as a bare URL ("No information is available for this page") without ever reading a `noindex`. Google's guidance is to let the page be crawled and mark it `noindex`.

**Fix**: drop the two paths from `disallow` (keep `/api/`), and add `noindex` (keeping `follow`) in the two layouts:

```ts
// src/app/robots.ts
disallow: ["/api/"],

// src/app/reading/layout.tsx (and feedback/layout.tsx)
return { ...pageMeta.reading, robots: { index: false, follow: true } };
```

Add both pages to the `noindex` checks in `e2e/metadata.spec.ts`.

### S3. `WebSite` JSON-LD gives no site-name hints

**Problem**: the home page JSON-LD (`src/app/page.tsx:22`) has `name` but no `alternateName`, and nothing ties the site to a logo.

**Why it matters**: Google picks the site name shown above results from the home page's `WebSite` data, with `alternateName` as a fallback; on a host called `veyra-one`, with the old name still in its index, the hints decide whether results say "Lucero Tarot" or "Veyra". A top-level `Organization` with a logo is what Google uses for the brand image.

**Fix**:

```ts
{
  "@context": "https://schema.org",
  "@type": "WebSite",
  name: "Lucero Tarot",
  alternateName: ["Lucero"],
  url: absoluteUrl("/", language),
  inLanguage: language,
  description: siteMeta.description,
}
// and, as its own top-level block, where Google looks for a logo:
{
  "@context": "https://schema.org",
  "@type": "Organization",
  name: "Lucero Tarot",
  url: BASE_URL,
  logo: `${BASE_URL}/icons/icon-512.png`,
}
```

### S4. Lesson `Article` has no `image`

**Problem**: the `Article` JSON-LD on lesson pages (`src/app/learn/[lesson]/page.tsx:88`) has headline, description, author and publisher but no `image`.

**Why it matters**: `image` is one of Google's recommended Article properties; without it the lesson can't show a thumbnail in results that use one.

**Fix**: the share image, plus the square icon, since Google prefers 16:9, 4:3 or 1:1:

```ts
image: [new URL(SHARE_IMAGE.url, BASE_URL).href, `${BASE_URL}/icons/icon-512.png`],
```

### S5. Search Console steps missing from the domain move

**Problem**: #265 lists the steps for `lucerotarot.com` but not Search Console.

**Why it matters**: without a verified property and a submitted sitemap, the move gets no index coverage report and no Change of Address tool.

**Fix**: add to #265 (no new issue): verify `lucerotarot.com` as a Domain property in Google Search Console with a DNS TXT record, submit `https://lucerotarot.com/sitemap.xml`, and keep `veyra-one.vercel.app` 308-redirecting to the new host (Vercel domain redirect) so the old URLs pass on to the new ones.

### S6. The share image is English on Spanish pages

**Problem**: `opengraph-image.tsx` renders "A mirror for the present" (`:95`) and "Tarot for reflection" (`:149`), and every page, `/es` included, uses that one image.

**Why it matters**: a link shared in Spanish shows a Spanish title and description over an English card. It affects shares, not ranking.

**Fix**: prerender a second, Spanish image (for example a static route handler at `/opengraph-image-es`, built from the same component with the text passed in) with "Un espejo para el presente" and "Tarot para reflexionar", and pick it in `openGraphFor`/`twitterFor` by `language`. Bump `SHARE_IMAGE_VERSION` with it. Could wait for the copy review in #266.

## 5. Quick wins

1. S1: bump the share image version (one line).
2. S2: `noindex` instead of robots block for `/reading` and `/feedback`.
3. S3 and S4: add the missing JSON-LD fields.
4. S5: add the Search Console steps to #265.

## 6. Strengths

- Canonical, `hreflang` (with `x-default`) and `og:url` come from one helper (`src/lib/alternates.ts`), so every page agrees, and the sitemap uses the same helper.
- One URL is always one language: the first-visit guess is a 307 with `Vary`, and the language never depends on a cookie alone.
- Signed-in pages are `noindex` and redirect signed-out visitors; locked lessons are left out of the sitemap.
- Real 404s in both languages, with a `noindex` not-found page; old routes and old share images 308 to the new ones.
- Server-rendered content, one `h1` per page, translated card `alt` text, a static prerendered share image, and metadata covered by e2e tests (`e2e/metadata.spec.ts`).
- Lighthouse SEO 100 and LCP under 1 s on every page checked.

## 7. Proposed plan

1. **Brand in shares and results** (S1, S3, S4): one commit, `fix(seo): refresh share image and site name after the rename`.
2. **Utility pages** (S2): one commit, `fix(seo): noindex reading and feedback instead of blocking them`.
3. **Search Console** (S5): an edit to #265, no code.
4. **Spanish share image** (S6): its own change, after #266.
