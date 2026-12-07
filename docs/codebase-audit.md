# Codebase audit: Veyra

Date: 2026-12-06. Scope: the whole repository, `main` at `1900932`. Analysis only; nothing was changed except this report.

## Triage (2026-12-07, `main` at `7fcd16c`, #125)

| ID  | Status                                                                                                                                                                    |
| --- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| V1  | Fixed: README is 126 lines with a screenshot. Next review: #128 (`/readme`).                                                                                              |
| V2  | Fixed: every `fill` image has `sizes`.                                                                                                                                    |
| V3  | Fixed: descriptions live in `lib/cardDescriptions.ts`, outside `lib/cards`; no import-time patching.                                                                      |
| V4  | Fixed: the journal selects only the title (`JOURNAL_LIST_COLUMNS`) and pages by 20.                                                                                       |
| V5  | Mostly fixed: save logic extracted to `hooks/useSaveReading.ts`. Kept: its unit tests, #139.                                                                              |
| V6  | Mostly fixed: quick read, suggestions, curated questions and the deck filter are gone from the UI. Kept: the 1- and 2-card API paths, #140.                               |
| V7  | Mostly fixed: `<html lang>` and first paint use the server-read language; titles stay English by choice. Kept: client translation wrappers, #138.                         |
| V8  | Fixed: both failures are `role="alert"`.                                                                                                                                  |
| V9  | Mostly fixed: `AuthModal` uses the ui package's `Dialog`, so it is now only the form; splitting the form logic out is dropped. Kept: the sign-up / sign-in tablist, #137. |
| V10 | Fixed: Prettier with `format:check` in CI.                                                                                                                                |
| V11 | Fixed: `ReadingError` union instead of strings.                                                                                                                           |
| V12 | Mostly fixed (#87): security headers, a privacy page, cookieless Vercel Web Analytics disclosed there. Kept: Content-Security-Policy, #135.                               |
| V13 | Fixed: the unused SVGs are gone.                                                                                                                                          |
| V14 | Mostly fixed: the `proxy.ts` matcher covers only journal, auth and the readings API. Kept: the `!` env assertions, #141.                                                  |

The next audit (#126) will replace this report.

## 1. Snapshot

**Stack:** Next.js 16 (App Router), React 19, TypeScript (strict), Tailwind 4, Supabase (auth, Postgres, RLS), Gemini via `@google/genai`, Resend, zod, Vitest, Playwright and axe-core, deployed on Vercel. The shared `@josefinaestevez/ui` package supplies the palette and base components.

**Size:** 113 files under `src`, about 11,300 lines of TS/TSX, of which about 1,700 are card data tables. 25 unit-test files (677 tests), 9 guest e2e specs plus a signed-in suite, pgTAP tests for the RLS policies, three CI workflows.

**Overall impression:** this is unusually rigorous for a portfolio project. The reading state machine, request timeouts and aborts, input validation, rate limiting, RLS tests and accessibility checks are all deliberate and documented. What is left is mostly _presentation and surface area_: a README that tells too much and shows nothing, a few big components, code kept for features that are switched off, and some easy performance wins. There are no High-severity findings: no correctness bugs and no security holes turned up.

**What an interviewer would notice:**

1. 👍 The engineering discipline: tested async flows with abort and timeout handling, zod at every boundary, RLS tested in the database, e2e with axe in CI.
2. 👎 The README is long and has no screenshot or demo GIF. The reader has to scroll past a wall of text before seeing what the app looks like.
3. 👎 `ReadingDisplay.tsx` (300 lines) and `AuthModal.tsx` (359 lines) do a lot, and several features are hidden but still in the code. Expect "why is this here?" questions.

## 2. Findings

| ID  | Area         | Finding                                                                                 | Location                                                                  | Severity | Effort |
| --- | ------------ | --------------------------------------------------------------------------------------- | ------------------------------------------------------------------------- | -------- | ------ |
| V1  | Presentation | README has no visuals, buries the pitch, and has a misplaced paragraph                  | `README.md:1-20`, `:103`                                                  | Med      | S      |
| V2  | Performance  | `next/image` with `fill` and no `sizes`                                                 | `CardBrowser.tsx:30`, `ReadingDisplay.tsx:224`, `CardReveal.tsx:113`, `CardText.tsx:21` | Med      | S      |
| V3  | Performance  | All card descriptions (both languages) ship in the client bundle; data is patched at import | `constants/majorArcana.ts:249`, `lib/cards.ts:2`                      | Med      | M      |
| V4  | Performance  | Journal list fetches every full reading and has no limit                                | `app/journal/page.tsx:47`                                                 | Med      | S      |
| V5  | Structure    | `ReadingDisplay` mixes display with save orchestration, cross-tab sync and sign-in handoff | `components/reading/ReadingDisplay.tsx`                                | Med      | M      |
| V6  | Dead code    | Hidden features still wired in (quick read, suggestions, curated questions, deck filter) | `useReading.ts`, `IntentionGate.tsx`, `api/suggest-questions`            | Med      | M      |
| V7  | UX           | Language is only known after hydration: English flash, `lang="en"`, English titles      | `LanguageContext.tsx`, `layout.tsx:65`                                    | Med      | L      |
| V8  | Accessibility | Failures are not announced (reading error, save error)                                 | `app/reading/page.tsx:121-137`, `ReadingDisplay.tsx:287`                  | Med      | S      |
| V9  | Structure    | `AuthModal` re-implements what the platform and the ui package provide                 | `components/auth/AuthModal.tsx:88`, `:237`, `:255`                        | Low      | M      |
| V10 | DX           | No formatter; style drifts between files                                                | repo root, `.github/workflows/ci.yml`                                     | Low      | S      |
| V11 | Types        | Error state is a string compared with constants                                         | `types/index.ts:72`, `app/reading/page.tsx:124`                           | Low      | S      |
| V12 | Security     | No security headers; analytics loads without consent                                   | `next.config.ts`, `layout.tsx:75`                                         | Low      | M      |
| V13 | Cleanup      | Unused create-next-app assets in `public/`                                              | `public/*.svg`                                                            | Low      | S      |
| V14 | Performance  | `proxy.ts` calls Supabase on every request                                              | `proxy.ts:35`                                                             | Low      | S      |

## 3. Details

### V1. README: no visuals, long, one misplaced paragraph

**Problem.** The README is 187 lines and has no image. The pitch is good (lines 1–7) but the next thing is a features list in which one bullet (`:19`, "Quota-friendly AI calls") is a single 250-word paragraph, followed by auth and e2e setup detail that only a contributor needs. Line 103 (the paragraph about the shared ui package) sits under "Tests and CI", where it doesn't belong.

**Why it matters.** The README is the first thing an interviewer opens, and the live link is only one line in.

**Fix.**
- Add one screenshot or a short GIF of a reading right under the first paragraph, and a "Why I built it / key decisions" section of four or five bullets (state machine, quota handling, RLS, e2e + axe).
- Keep features to one line each and move the long paragraphs (quota handling, auth setup, e2e details) to `docs/` with a link.
- Move the ui-package paragraph to the Stack section.

### V2. Images with `fill` and no `sizes`

**Problem.** All four `<Image fill …>` usages omit `sizes`. Without it Next assumes the image is as wide as the viewport and serves a large variant, even for the small tiles in the card library grid.

```tsx
// before (CardBrowser.tsx:30)
<Image src={card.imageUrl} alt={cardName(card, language)} fill className="object-contain" />
// after: match the real rendered width of each place
<Image src={card.imageUrl} alt={cardName(card, language)} fill sizes="(min-width: 1024px) 160px, 33vw" className="object-contain" />
```

**Why it matters.** The card library shows up to 78 images; this is the cheapest Lighthouse and bandwidth win in the project. Also, the cards in the reading (`ReadingDisplay.tsx:224`, a fixed `w-32` box) only ever need about 128px.

### V3. All card descriptions ship to the browser; data patched at import

**Problem.** `lib/cards.ts` imports `minorArcana`, and both card files import `expandedDescriptions.ts` (about 100 KB of source). Client code reaches `lib/cards` (for example `useReading.ts` imports `drawCards`), so a client chunk containing every description in English and Spanish exists (`.next/static/chunks/…`, 164 KB raw). Separately, `majorArcana.ts:249-252` overwrites `card.description` in a loop when the module loads, which makes the data hard to follow (the literal in the file isn't what the app uses).

**Why it matters.** The reading flow only needs names, keywords and images. The long descriptions are only shown in the card library and on card pages. The import-time patching is the kind of thing an interviewer asks about.

**Fix.**
1. Merge the expanded text into the card data (or build the cards from both tables in one place) so nothing mutates at import.
2. Move description lookup to its own module, imported only by the card library and card page, and keep `lib/cards` free of it.
3. Check with `next build` output or `@next/bundle-analyzer` that `/reading` no longer loads it.

Note: the card library needs both languages on the client until V7 is solved, so this is a "load it only where it is used" fix, not a "move it to the server" one.

### V4. Journal list over-fetches and is unbounded

**Problem.** `app/journal/page.tsx:47` selects the whole `reading` JSON (long interpretations included) for every saved reading, but the list only shows `reading.title`. There is no `limit` or pagination.

```ts
// before
.select("id, created_at, intention, drawn_cards, reading")
// after: only the title, newest 50 (PostgREST JSON path)
.select("id, created_at, intention, drawn_cards, title:reading->>title")
.order("created_at", { ascending: false })
.limit(50)
```

`SavedReading` and `journalListResult` change with it. **Why it matters:** the page gets slower with every saved reading, and a reviewer reading `.select(...)` sees it right away. Add "load more" later if needed.

### V5. `ReadingDisplay` does too much

**Problem.** 300 lines combining the visual reading with: the save request and its `saving` guard, the sign-in handoff (`keepForReturn`, nonces, `pendingReadingStores`), auto-save after a redirect, cross-tab "saved elsewhere" sync, and focus management. It has an `eslint-disable react-hooks/set-state-in-effect` and five refs. It is correct and well commented, but it is hard to explain in an interview.

**Fix.** Extract a `useSaveReading({ reading, drawnCards, intention, resume })` hook (same folder or `hooks/`) that returns `{ saveState, save, savedRef, forgetKept, cancelPending }`. `ReadingDisplay` keeps the markup and calls the hook. Behaviour stays the same; the hook can then be unit-tested like `useReading`, which today has no unit tests for the save logic (only e2e).

### V6. Hidden features still wired in

**Problem.** The README (`:15`) says the full 78-card deck, quick read, curated questions and AI-suggested questions are "still in the repo, but the reading menu doesn't offer them" (#23). They still cost surface: `proceedQuick`, `requestSuggestions`, `pickSuggestion`, `setDeckFilter`, `SUGGEST_*` actions, `IntentionGate` props, `FindOneInput`, `CuratedQuestionsInput`, the `/api/suggest-questions` route, its rate limiter, tests and e2e fixtures. `setDeckFilter` has no caller in the UI.

**Why it matters.** Code that can't be reached is the first thing a reviewer asks about, and it makes `useReading` and `IntentionGate` look bigger than the product is.

**Fix (needs your decision).** Either remove it (git history and a tag keep it; about 300 lines of components plus a route and its tests) or put it behind one explicit `FEATURES` constant so the reason is visible in code, not only in the README. I'd remove it unless you plan to bring it back soon.

### V7. Language is client-only

**Problem.** `LanguageContext` reads `localStorage` and `navigator.language` after hydration; the server snapshot is always `"en"`. Consequences: a Spanish reader sees English first and then a switch; `<html lang="en">` is rendered for everyone and patched in an effect; page titles and metadata stay English (the comment at `layout.tsx:26` says so); and server pages need small client wrappers (`JournalText`, `CardName`) just to translate.

**Why it matters.** This is the most visible UX seam in a bilingual app. I haven't watched the flash in a browser; it follows from the code, so check it manually (throttle CPU, set the browser language to Spanish).

**Fix.** Store the choice in a cookie as well and read it in the root layout with `cookies()`, so the first paint and `<html lang>` are right. The cost is that the root layout becomes dynamic. If that trade-off isn't worth it, document it in the README as a decision. Solving this also removes the need for V3's "ship both languages".

### V8. Failures are not announced

**Problem.** In `app/reading/page.tsx:121-137` the error text is a plain `<p>` and the button that had focus is gone, so a screen-reader user hears nothing after "loading". In `ReadingDisplay.tsx:287` a failed save only changes the button label to "Try again to save"; there is no message.

```tsx
<p role="alert" className="font-sans text-arcana-mist text-sm">…</p>
```

Same for the save error: render a short `role="alert"` message next to the button. Also give the error block focus on mount (like `savedRef` already does for the saved message) so keyboard users land on it.

### V9. `AuthModal` re-implements shared pieces

**Problem.** Three things in 359 lines:
- `handleKeyDown` (`:88`) builds a manual Tab focus trap. A native `<dialog>` opened with `showModal()` already makes the rest of the page inert, so the extra trap is mostly redundant.
- The shared ui package has a `Dialog` (`dist/components/Dialog.js`) but veyra doesn't use it; Phase will need the same window.
- The Google button (`:237`) is a raw `<button>` with hard-coded classes instead of `Button`, and the sign-up / sign-in tabs (`:255`) are `aria-pressed` buttons rather than a tablist.

**Fix.** Check whether `Dialog` from the ui package covers the focus return, backdrop click and Escape behaviour that the e2e tests check; if it does, use it and delete the custom code. If not, upstream the missing parts to ui so both apps share them. Then split the form logic (`handleSubmit`, `handleGoogle`) from the markup. Do this after V5 so the two refactors don't overlap.

### V10. No formatter

**Problem.** There is no Prettier config and no format check in CI. Style drifts: trailing commas on some multi-line signatures and not others (`useReading.ts` vs `api.ts`), two blank lines in `app/reading/page.tsx` before the scroll effect, mixed arrow-function layouts.

**Fix.** Add Prettier (`printWidth: 120` matches the existing code) and a `format:check` step to `ci.yml`. Run it once as its own commit so later diffs stay clean. Do this first.

### V11. Stringly-typed error state

**Problem.** `ReadingState.error` is `string | null` (`types/index.ts:72`), and the page decides what to show with `error === BUSY_ERROR ? … : error === TIMEOUT_ERROR ? … : …` (`app/reading/page.tsx:124`). The hook stores raw `err.message` for everything else, such as `Reading request failed (500): {...}`, which is never shown.

**Fix.** `error: "busy" | "timeout" | "failed" | null`, produced in `errorMessage()`; the page becomes a lookup, `t.reading[`${error}Message`]`-style. The reducer tests keep working with small edits.

### V12. Production hardening

**Problem.** `next.config.ts` is the empty scaffold. No security headers are set (CSP, `X-Content-Type-Options`, `Referrer-Policy`, `frame-ancestors`). Google Analytics loads whenever `NEXT_PUBLIC_GA_ID` is set, with no consent step or privacy page, for a bilingual app aimed partly at Spanish readers (GDPR/ePrivacy apply). The README also notes that on the Gemini free tier prompts may be used by Google; the UI asks users not to share sensitive details, but there is no privacy page to point to.

**Fix.** Add a `headers()` block with the safe basics first (a CSP needs care with GA and inline styles, so do it as its own step). For analytics, either add a small consent banner or switch to a cookieless option. At least add a short privacy note. This is a product decision more than a code fix.

### V13. Leftover create-next-app assets

`public/file.svg`, `globe.svg`, `next.svg`, `vercel.svg`, `window.svg` are not referenced anywhere (checked `src`, `e2e`, `README.md`). Delete them.

### V14. `proxy.ts` runs for almost every request

**Problem.** The matcher (`proxy.ts:35`) excludes only static assets, so `supabase.auth.getUser()` runs on every page and API call, including `/api/reading`, `/api/feedback` and the public card pages. For a signed-in reader that is a Supabase round trip each time. The env values are also asserted with `!`.

**Fix.** Measure first. If it matters, narrow the matcher to routes that read the session on the server (`/journal/:path*`, `/auth/:path*`, `/api/readings/:path*`). Keep it as is if any other server code relies on the refreshed cookie.

## 4. Quick wins (recommended order)

1. **V10** Prettier + CI check, one formatting commit. Do this first so later diffs are small.
2. **V13** delete the five unused SVGs.
3. **V2** add `sizes` to the four images.
4. **V4** select only the title and add a limit in the journal list.
5. **V8** add `role="alert"` (and focus) to the two failure messages.
6. **V1** add a screenshot and a short "key decisions" section to the README; move the long paragraphs to `docs/`.
7. **V11** typed error state.

## 5. Strengths (good for interviews)

- **State management:** `readingReducer` with an exhaustive `never` check, and async flows (`loadReading`, `loadSuggestions`) kept outside the hook so each branch is tested with a plain `dispatch`.
- **Resilience:** one abort-and-timeout helper (`withTimeout`) shared by every request, a client timeout deliberately longer than the server deadline, and "busy" handling with `Retry-After`, all explained in comments.
- **Validation at the edges:** zod schemas for every request, and a lenient schema for model output that trims and fills in rather than failing the whole reading.
- **Abuse control:** per-IP limiter plus an instance-wide sliding-window cap sized for the free tier, with the best-effort limits stated honestly.
- **Data security:** row-level security tested with pgTAP against a local database, an open-redirect sanitizer with its own tests, and the auth callback tested.
- **Testing and CI:** 677 unit tests with coverage thresholds, e2e in English and Spanish, axe on every step of the reading flow, and signed-in e2e against a local Supabase.
- **Design system discipline:** colours come from the shared tokens; the only hex values in components are the OG image and the Google logo.
- **Accessibility care:** native `<dialog>`, focus returned to the opener, a visually hidden `h1` per step, focus moved to the "saved" message.
- **Documentation:** comments explain _why_ (timeouts, retries, the recovery session), not what.

## 6. Proposed plan

| Batch | Contents                                                                  | One commit each?                   |
| ----- | ------------------------------------------------------------------------- | ---------------------------------- |
| A     | **Tooling and cleanup:** V10 (Prettier, own commit), V13                  | two commits                        |
| B     | **Quick performance:** V2, V4                                             | one commit each                    |
| C     | **Messages and types:** V8, V11                                           | one commit each                    |
| D     | **README and docs:** V1                                                   | one commit                         |
| E     | **Structure:** V5 (extract `useSaveReading`), then V9 (`AuthModal`)       | one commit each; V5 first          |
| F     | **Bundle:** V3 (split descriptions, remove the import-time patching)     | one commit; verify with a build    |
| G     | **Decisions for you:** V6 (remove or flag hidden features), V7 (cookie language or document it), V12 (headers, consent, privacy note), V14 (measure first) | discuss before any code |

Batches A–D are safe and independent. E and F touch tested code, so run lint, type-check, unit tests, build and e2e after each. G needs your call on scope.

**Which IDs or batches should I apply?**
