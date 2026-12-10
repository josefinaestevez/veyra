# Codebase audit: Veyra

2026-12-10, `main` at `219cdbe` (line numbers refer to that commit). Analysis only; F4 and F5 were then fixed in the same PR (#213). Replaces the 2026-12-07 report, whose findings (#142–#145) are all fixed. This pass focuses on what shipped since and had no review yet: the Upstash rate limiter (`lib/shared-limit.ts`), Spanish under `/es` (`proxy.ts`), hreflang and the sitemap, the Content-Security-Policy, lessons with progress, and the Ko-fi link. The rest of the app was re-read for regressions only. Findings are filed as P2 issues #214–#219.

Open issues not repeated here: #210 (`/es/the-tarot` is a 404, fixed in #212 while this audit ran), #211 (redirect signed-out visitors of private pages to sign-in) and #7 (shared auth package).

## 1. Snapshot

Next.js 16.5 (App Router, `proxy.ts`, Turbopack), React 19, TypeScript (strict), Tailwind 4 with `@josefinaestevez/ui`, Supabase (auth, Postgres with RLS and insert triggers), Gemini through `@google/genai`, Resend, Upstash Redis over REST for shared rate limits, zod at every boundary, Vercel. About 9,700 lines of non-test TS/TSX (1,800 of them card, lesson and translation data), 39 unit-test files with 907 tests, 20 e2e specs (guest, and signed-in against a local Supabase), pgTAP tests for both tables. Lint, typecheck, unit tests and `next build` pass; `npm audit` reports 0 vulnerabilities.

The new code holds up well. The rate limiter is the best-engineered part of the app: an atomic Lua sliding window across several windows, a timeout, a circuit breaker, local fallback, hashed IPs and per-environment keys, all tested. What this pass found is small and sits at the edges of the `/es` routing: the proxy trusts a language header from the client on the strength of a Next.js behaviour that doesn't happen under `next start`, and `/es` also serves files that aren't pages. Nothing is exploitable, and nothing breaks the app.

An interviewer would notice:

- 👍 The shared rate limiter: one atomic script, fails open to in-memory counting, pauses a failing store, never stores an IP.
- 👍 SEO per language done properly: canonical per language, `hreflang` with `x-default`, a sitemap with alternates, localized JSON-LD, all covered by e2e.
- 👎 `src/proxy.ts` (and the README) say Next.js runs the proxy a second time on the rewritten path, and accept a client-sent `x-veyra-language` header because of it. Under `next start` it runs once (F1).

## 2. Findings

| ID  | Issue | Area          | Finding                                                                                         | Location                                                                                      | Severity | Effort |
| --- | --- | ------------- | ----------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------- | -------- | ------ |
| F1  | #214 | Correctness   | The proxy trusts a client-sent language header, for a second proxy run that doesn't happen      | `src/proxy.ts:28-31`, `:74`; `README.md:138`; `src/proxy.test.ts:142-188`                     | Low      | S      |
| F2  | #215 | Routing / SEO | `/es/...` serves files that aren't pages (`/es/sitemap.xml`, `/es/robots.txt`, icons) with 200  | `src/proxy.ts:36`, `:91-93`                                                                   | Low      | S      |
| F3  | #216 | Scalability   | Card and lesson share images are rendered again on every request, and are all the same picture | `src/app/cards/[id]/opengraph-image.tsx`, `src/app/learn/[lesson]/opengraph-image.tsx`        | Low      | S      |
| F4  | #217 (fixed) | Accessibility | "Mark as done" is a toggle without a pressed state; pressing "✓ Done" silently unmarks          | `src/components/lessons/LessonProgressViews.tsx:88-93`                                        | Low      | S      |
| F5  | #217 (fixed) | Accessibility | The Ko-fi link opens a new tab without saying so                                                | `src/components/ui/Footer.tsx:21-25`                                                          | Low      | S      |
| F6  | #218 | Security      | The CSP has no violation reporting, so a policy that breaks a page in production goes unseen    | `src/lib/csp.ts:27-40`                                                                        | Low      | M      |
| F7  | #219 | Readability   | The proxy's list of "routes that read the session" is out of date since lesson progress         | `src/proxy.ts:95-102`                                                                         | Low      | S      |

Checked and not a finding:

- **Rate limiter.** The Lua script checks every window before recording in any, so a refused call costs no budget; keys carry `VERCEL_ENV`, so previews don't spend production's budget; the URL/token pairs are never mixed; a non-JSON or slow answer falls back to memory. A call refused by the Gemini cap still counts against the caller's per-IP limit, which is acceptable at 3 a minute.
- **Lesson progress writes** have no per-user burst limit, unlike `/api/readings`. The database caps each reader at 100 rows and the advisory lock makes the count safe under parallel inserts, so the worst case is a stream of cheap idempotent writes from one signed-in account.
- **Every page renders on each request** (`Cache-Control: private, no-store`). That is the documented cost of the nonce CSP (`README.md:137`), and it's far from Vercel's free-tier limits at this traffic.
- **Ko-fi URL**: `supportUrl()` accepts only `https`, normalizes it, and has tests. `rel="noopener"` plus the site's `Referrer-Policy` send Ko-fi only the origin.

## 3. Details

### F1. The proxy trusts a client-sent language header

**Problem.** `proxy.ts:30` treats an unprefixed request that already carries `x-veyra-language: es` as "the second run after the rewrite", keeps the header, and so renders Spanish:

```ts
const rewritten = !prefixed && request.headers.get(LANGUAGE_HEADER) === "es";
const spanish = prefixed || rewritten;
```

The premise, also stated in the README's trade-offs (`README.md:138`) and in `proxy.test.ts:142`, is that Next.js runs the proxy again on the rewritten path. I checked it with a production build (`next build && next start`) and a log line at the top of `proxy()`: `/es/cards` and `/es/cards/the-fool` each logged **one** run, with no language header. The Next.js 16.5 docs (`file-conventions/proxy.md`, "Execution order") list the proxy once, too. So the only request that reaches the `rewritten` branch is one where the client sent the header itself: `curl -H "x-veyra-language: es" /cards` returns `<html lang="es">` with the canonical `…/es/cards` at the English URL.

The mitigation for that, `Vary: …, x-veyra-language` (`proxy.ts:74`, tested at `proxy.test.ts:184`), doesn't reach the browser either: for pages, the final response's `Vary` is Next.js's own (`rsc, next-router-state-tree, …, Accept-Encoding`). The unit test checks the proxy's return value, not what is sent.

**Why it matters.** Nothing is exploitable today: pages are `private, no-store`, so a forged header only changes the forger's own response. But the code trusts client input on a false premise, and the README tells a reader something about Next.js that isn't so. It's the kind of claim an interviewer may test. If the pages ever get cached (the obvious next step if the CSP changes), the dropped `Vary` would make the forged header a cache-poisoning bug.

**Fix.** First confirm on a Vercel preview: add a temporary `console.log` at the top of `proxy()`, open `/es/cards`, and count the runs in the function logs. If it's one, as locally, the URL alone decides:

```ts
// before
const rewritten = !prefixed && request.headers.get(LANGUAGE_HEADER) === "es";
const spanish = prefixed || rewritten;
// after: the header is always overwritten or dropped in next(), as it is today
const spanish = prefixed;
```

Then drop the `LANGUAGE_HEADER` part of the `Vary` line (keep `Accept-Language, Cookie` for the redirect, where it is sent), replace the "lets the run after the rewrite through" and "forged header" tests with one that a forged header on `/cards` renders English, and fix `README.md:138`.

### F2. `/es` serves files that aren't pages

**Problem.** The proxy refuses `/es/api/...` and `/es/auth/callback` (`isUnprefixedOnly`), and rewrites everything else under `/es`. Metadata routes and public files are reachable under the prefix with 200: `/es/sitemap.xml`, `/es/robots.txt`, `/es/manifest.webmanifest`, `/es/favicon.ico`, `/es/opengraph-image`, and the nested image routes `/es/cards/<id>/opengraph-image` and `/es/learn/<lesson>/opengraph-image`. Each is a second URL for the same file.

**Why it matters.** Small: crawlers read only `/robots.txt` and the sitemap URL it names. But it's the same class of bug as #209 and #210 (what `/es` matches), and a duplicate sitemap URL is something an SEO check flags.

**Fix.** 404 any `/es` path that has a file extension or is a metadata route, next to the existing check:

```ts
// Files and metadata routes have no Spanish twin: /es/sitemap.xml is a 404.
// Whole segments only, anywhere in the path, so a page like /iconography still works.
const NOT_A_PAGE = /\.[a-z0-9]+$|(^|\/)(opengraph-image|twitter-image|icon|apple-icon)(\/|$)/i;
if (prefixed && (isUnprefixedOnly(pathname) || NOT_A_PAGE.test(pathname))) return new NextResponse(null, { status: 404 });
```

Add the paths to the "does not serve API routes or the auth callback under /es" test. The #210 fix (#212) also changed the top of `proxy()`: start from current `main`.

### F3. Share images are rendered on every request

**Problem.** #185 gave card and lesson pages a share image by re-exporting the root image from `cards/[id]/opengraph-image.tsx` and `learn/[lesson]/opengraph-image.tsx`. Because the segments are dynamic and have no `generateStaticParams`, both image routes are dynamic (`ƒ` in the build output) and answer with `Cache-Control: public, max-age=0, must-revalidate`. Every crawler or chat app that unfurls a card link runs `ImageResponse` again, for 78 cards and every lesson, and each renders the same picture under a different URL.

**Why it matters.** Image generation is the most CPU-heavy thing the app does outside Gemini, and the free plan bills active CPU. Social and search crawlers fetch these in bursts.

**Fix.** Since the picture is the same, point to the static one and delete the two re-exports:

```ts
// lib/alternates.ts, openGraphFor()
images: [{ url: "/opengraph-image", width: 1200, height: 630, alt: "Veyra" }],
```

(and `twitter.images` where the pages set `twitter`). If per-card images come later, add `generateStaticParams` to the image file instead, so they're built once. Keep the e2e check from #185 that these pages have an `og:image`.

### F4. "Mark as done" is a toggle without a pressed state

**Fixed in #213:** one name ("Mark as done") with `aria-pressed`; the ✓ and the ghost style show the state.

**Problem.** The button reads "Mark as done", then "✓ Done" (`ghost`), and pressing "✓ Done" unmarks the lesson. A screen reader hears "✓ Done, button" with nothing to say that it's on or that pressing it undoes it, and the change itself isn't announced.

**Fix.** Make it a real toggle with a stable name:

```tsx
<Button variant={isDone ? "ghost" : "primary"} aria-pressed={isDone} isLoading={saving.has(lessonId)} onClick={() => void toggle(lessonId)}>
  {isDone ? `✓ ${t.lessons.done}` : t.lessons.markDone}
</Button>
```

with the visible text kept, or use one label ("Done") with `aria-pressed`. Add an assertion to `e2e/signed-in/learn.spec.ts`.

### F5. The Ko-fi link opens a new tab without saying so

**Fixed in #213.**

**Problem.** `FooterAnchor` opens external links in a new tab (on purpose, so a reading isn't lost) but neither the label "Support Veyra" nor anything else tells the user, which WCAG technique G201 asks for.

**Fix.** A hidden hint, translated. `FooterAnchor` is its own component, so it reads `t` itself, and `opensInNewTab` is a new key in `Translations` (`src/lib/translations.ts`):

```tsx
function FooterAnchor({ href, children, ...props }: LinkProps) {
  const { t } = useLanguage();
  if (href.startsWith("/")) return <Link href={href} {...props}>{children}</Link>;
  return (
    <a href={href} target="_blank" rel="noopener" {...props}>
      {children}
      <span className="sr-only"> {t.opensInNewTab}</span>
    </a>
  );
}
```

(or a visible `↗` with `aria-hidden` plus the hint). Check `e2e/support-link.spec.ts` against the accessible name.

### F6. CSP violations aren't reported

**Problem.** The nonce CSP is strict (`style-src` needs the nonce too). The e2e suite fails on any violation, which covers what the tests visit, but in production a blocked script or `<style>` (a ui package update, Vercel injecting something, a page the tests don't open) fails silently.

**Fix.** Report, don't guess: add `report-to` with a `Reporting-Endpoints` header, plus `report-uri` to the same URL for Firefox and older Safari (browsers that support `report-to` ignore `report-uri`), pointing at a small route that logs a trimmed report (directive, blocked URI, page path, no IP), rate-limited with `createIpLimit`. Optionally run a `Content-Security-Policy-Report-Only` stricter policy alongside to test changes. Medium effort because the endpoint is new public surface; skip if you'd rather keep the API small, and say so in the README.

### F7. The proxy's session list is out of date

**Problem.** `proxy.ts:95` says "Only these read the session on the server: the journal pages, the auth pages and /api/readings". Since #182, `/api/lesson-progress` and `/api/lesson-progress/[lesson]` read it too but aren't in `readsSession` or the matcher. It works, because route handlers can set the refreshed cookies themselves (`lib/supabase/server.ts`), but the comment is wrong and the next reader will wonder which is intended.

**Fix.** Either add `api/lesson-progress` to `readsSession` and the matcher, for consistency with `/api/readings`, or (simpler, no extra round trip) correct the comment: route handlers refresh their own cookies; the proxy only needs to refresh for Server Components.

## 4. Quick wins

1. F7 (comment) · 2. F3 · 3. F1 (after one preview check) · 4. F2

## 5. Security summary

| Point                          | Status | Note                                                                                                                                                                         |
| ------------------------------ | ------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Secrets & config               | 🟢     | Public: Supabase URL and anon key, Ko-fi URL. Gemini, Resend and Upstash tokens are server-only; `.env*` ignored, `.env.example` lists the new variables                     |
| Dependencies & Actions         | 🟢     | `npm audit` 0; third-party actions pinned by SHA, workflows with top-level read-only `permissions` (#208), Dependabot with cooldown                                          |
| Authentication & authorization | 🟢     | Every route that touches user data (`/api/readings`, `/api/lesson-progress`) checks `getUser()`; `/api/reading` and `/api/feedback` are open to guests by design, behind per-IP and global limits; RLS and insert triggers on both tables with pgTAP tests; no service-role key in the app                                                   |
| Untrusted input                | 🟡     | zod on every body, lesson ids checked against the list; F1: a client header picks the render language (no impact while pages are `no-store`)                                |
| Browser hardening              | 🟡     | Nonce CSP with `strict-dynamic`, `frame-ancestors 'none'`, `form-action 'self'`, security headers, `Secure` cookies on https; F6: no violation reporting                     |
| Errors & data exposure         | 🟢     | Generic errors, details in server logs; the store gets an HMAC of the IP, never the IP; reading, feedback and save routes rate-limited, sign-in limits are Supabase's own   |

## 6. Strengths

- **Rate limiting across instances** (`lib/shared-limit.ts`): one Lua script records a call in every window only when all allow it; a 1 s timeout, then a 30 s pause after three failures; local fallback; per-environment keys; refusals remembered locally so a flood doesn't spend the store's command quota. Easy to explain and tested at every branch.
- **Spanish URLs** (`lib/localized-href.ts`, `LocalizedLink`): one function decides every internal link, the language is known on the server for the first paint, and the first-visit redirect stops once a choice is saved so Back never loops.
- **SEO per language**: `alternatesFor()` builds canonical, `hreflang` and `x-default` for pages and the sitemap from one place; JSON-LD uses the same URLs; e2e checks them in both languages.
- **The CSP** is nonce-based with `strict-dynamic`, styles included, and every e2e test fails on a violation. The README states its cost (dynamic pages).
- **Lessons**: content typed per language with unit tests for shape parity and valid card ids; progress is optimistic with rollback, keyed by user so switching accounts starts clean, and bounded in the database.

## 7. Proposed plan

| Batch                 | Findings   | Notes                                                                 |
| --------------------- | ---------- | --------------------------------------------------------------------- |
| 1. Lessons and footer | F4, F5     | done in #213                                                          |
| 2. Share images       | F3         | one PR; keep #185's `og:image` e2e check                              |
| 3. Proxy cleanup      | F1, F2, F7 | #210 is merged; confirm the single proxy run on a preview first    |
| 4. CSP reporting      | F6         | optional; decide whether a public report endpoint is worth it         |
