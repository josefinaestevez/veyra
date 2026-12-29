# Lucero Tarot

A bilingual (English / Spanish) tarot app for self-reflection, not fortune-telling, for people who want a prompt to think something through.

## Demo

Live: https://veyra-one.vercel.app/ (moving to lucerotarot.com, see [#265](https://github.com/josefinaestevez/veyra/issues/265))

![The second card of a Big picture reading, The Empress, turned over under the label "Where you stand", with its keywords and a one-line reflection](docs/images/lucero-reading.png)

## Features

- **Reading types.** A daily card (one card from the full deck), a reflection (three cards from all 78), the big picture (three Major Arcana) or a deeper reading (the 7-card Horseshoe, from all 78), defined in `src/lib/spreads.ts`. The reading type sets the number of cards and the deck, so there is no separate deck switch.
- **An optional question.** After choosing the reading, add a question or leave it empty for an open reading. The daily card skips this step.
- **AI interpretations.** Gemini interprets the cards with a system prompt (`src/lib/reading-prompt.ts`) that rules out predictions and supernatural claims, explains the suits and court cards, and gets the spread's balance (how many Major Arcana, which suits) counted by the app. The output is structured JSON: title, per-card interpretations, how the cards speak to each other ("The cards together", for more than one card), reflection questions, actions and a closing note.
- **One card at a time.** A reading of several cards is read step by step (`src/components/reading/ReadingFlow.tsx`): an opening with the title and the question, one step per card where the card is turned over with its meaning, then the cards together with the summary, questions and Save to journal. The reading is asked for as soon as the cards are drawn, so it is usually ready by the first card. A daily card, or a reading restored after sign-in to be saved, shows on one page, as the journal does.
- **Reading journal.** Sign in with Supabase Auth (email, Google or Apple) to save, revisit and delete past readings, or delete the whole account (with its readings and course progress) from the foot of the journal. Row-level security keeps each user's readings private. A forgotten password can be reset by email from the sign-in window. Signed-out visitors to the journal are sent to a sign-in page and brought back afterwards; actions on public pages, like saving a reading, open the sign-in window instead.
- **Learn.** A short tarot course in phases, written by hand rather than generated: first steps (what tarot is, one card, three cards), the Major Arcana (the journey and its three stages), and the Minor Arcana (the four suits and their numbers, one lesson per suit, the court cards), and your own practice (choosing a reading, asking a good question, patterns, the Horseshoe, hard cards and a daily habit, each ending with a link to start a reading, most of them opening the matching reading type). The first phase is open to everyone; the rest is for signed-in readers, and a signed-out visitor is sent to sign in and back (`src/constants/lesson-access.ts`). Signed-in readers can mark lessons as done, and the progress is saved with row-level security like the journal. Finishing a phase or the whole course gets a quiet ✦ mark, the list and each done lesson link to the next lesson not done yet, and a weekly rhythm ("You've practiced in 3 of the last 4 weeks") counts the weeks with a lesson done or a reading saved, with no streaks to lose (#223).
- **Card library.** Browse all 78 cards with extended descriptions.
- **Bilingual UI.** Switch between English and Spanish at any time using the footer. Spanish pages live under `/es` (`/es/cards/the-fool`); English keeps the unprefixed URLs.
- **Feedback form.** Open it from the footer to send feedback through Resend.
- **Abuse limits.** API routes validate input with zod, cap free-text length and rate-limit the Gemini and feedback endpoints per IP and saves per account. Stored readings are parsed before they are shown. Gemini calls also share an app-wide cap sized for the free tier; see [docs/ai-quota.md](docs/ai-quota.md).
- **Removed for now.** Curated questions and AI-suggested questions were hidden in [#23](https://github.com/josefinaestevez/veyra/issues/23) and removed in [#81](https://github.com/josefinaestevez/veyra/issues/81). Recover them from the git tag `pre-remove-hidden-features`. The full deck and one-card reading came back as reading types.

## Stack

- [Next.js 16](https://nextjs.org) (App Router), React 19, TypeScript
- Tailwind CSS 4
- [Supabase](https://supabase.com) for auth and Postgres, with row-level security
- Google Gemini (`gemini-3.5-flash-lite`) via `@google/genai`
- Resend for feedback email
- Deployed on Vercel, with Vercel Analytics

## Built with my libraries

- [`@josefinaestevez/ui`](https://github.com/josefinaestevez/ui): the Tailwind theme and the shared components: header, footer, language switcher, buttons, cards, text fields, alerts, the sign-in dialog, the confirm dialog for deleting an account, disclosure and not-found page. `src/app/globals.css` overrides the theme's violet palette with Lucero's own (ink, indigo, bone, brass and slate), for this app only. The app supplies the typefaces (Cormorant Garamond and Inter) in `src/app/fonts.ts`.
- [`@josefinaestevez/auth`](https://github.com/josefinaestevez/auth): the Supabase clients, the session refresh in `src/proxy.ts`, the sign-in callback and the redirect check. The sign-in provider is still this app's own.

## Getting started

You need Node 26, the version in `.nvmrc` (`nvm use` picks it up), a Supabase project and a Gemini API key. The signed-in and database tests also need Docker.

1. Install dependencies:

   ```bash
   npm install
   ```

2. Copy `.env.example` to `.env.local` and fill it in:

   | Variable | Required | Purpose |
   | --- | --- | --- |
   | `NEXT_PUBLIC_SUPABASE_URL` | yes | Supabase project URL |
   | `NEXT_PUBLIC_SUPABASE_ANON_KEY` | yes | Supabase anon key |
   | `SUPABASE_SECRET_KEY` | no | A Supabase secret key (**Project settings → API keys**), server only; "Delete account" returns 503 without it |
   | `GEMINI_API_KEY` | yes | Readings |
   | `RESEND_API_KEY` | no | Feedback email; the form returns 503 without it |
   | `FEEDBACK_TO_EMAIL` | no | Where feedback is sent |
   | `NEXT_PUBLIC_URL` | no | Base URL for metadata, sitemap and robots, e.g. `http://localhost:3000` |
   | `NEXT_PUBLIC_KOFI_URL` | no | `https` address of a Ko-fi page; adds a "Support Lucero" link to the footer |
   | `NEXT_PUBLIC_APPLE_SIGN_IN` | no | `true` shows "Continue with Apple" in the sign-in window and page, and the privacy page's Apple paragraph; set it once the Apple provider is set up ([docs/supabase-auth.md](docs/supabase-auth.md#sign-in-with-apple-246)) |
   | `UPSTASH_REDIS_REST_URL`, `UPSTASH_REDIS_REST_TOKEN` | no | Rate limits shared across instances; counted in memory without them |

   `npm run build` succeeds with none of these set. The `NEXT_PUBLIC_*` values are written into the browser bundle at build time, so set them before building; the others are read at runtime. Without the two Supabase variables (or with a blank one), readings and the tarot pages still work, signed out. Signing in, saving and the journal and password-reset pages fail (sign-in and password-reset links return to the home page with a sign-in error), and the server logs or browser console show an error that names the variables.

   The app is set up for the Gemini API free tier, which has low limits and different data terms; see [docs/ai-quota.md](docs/ai-quota.md#gemini-free-tier).

3. Apply the database migrations to your own Supabase project, once, when you set it up:

   ```bash
   npx supabase login
   npx supabase link --project-ref <your-project-ref>   # asks for the database password
   npx supabase db push
   ```

   After that, the production database is only migrated by `db-migrate.yml` from `main` (see Tests and CI), never from a local branch.

4. Configure Supabase Auth: Site URL, redirect URLs and the email templates. The steps are in [docs/supabase-auth.md](docs/supabase-auth.md).

5. Start the dev server:

   ```bash
   npm run dev
   ```

   Then open http://localhost:3000.

For a production build: `npm run build`, then `npm start`.

## Scripts and checks

```bash
npm run lint
npm run format:check  # `npm run format` fixes it
npm run typecheck
npm test              # Vitest unit tests, including the API route tests (Supabase is faked)
npm run test:coverage # the same with coverage thresholds, as CI runs it
npm run test:e2e      # Playwright guest flows, with axe accessibility checks
npm run test:e2e:auth # Playwright signed-in flows, against a local Supabase (needs Docker)
npx supabase test db  # pgTAP database tests, against a local Supabase (needs Docker)
npm run build
```

The browser and database tests need some setup first; see [docs/testing.md](docs/testing.md).

GitHub Actions runs on Node 26: lint, format check, type-check, coverage and build on pull requests and on pushes to `main` that change more than docs; the database tests and both Playwright suites (against a production build, with 4 workers) on pull requests; a weekly check of the links in the Markdown files; and, twice a day, a call to the production database through the Supabase API so the Free plan project isn't paused for inactivity (`.github/workflows/`). The keep-alive (`supabase-keepalive.yml`) reads two repository secrets, the production `SUPABASE_URL` and `SUPABASE_PUBLISHABLE_KEY`, and calls `public.keepalive()`, the only thing anon may use. On pull requests, jobs the changed files can't affect are skipped: a docs-only PR skips the build and browser tests, and the database tests only run when the database or its tests may have changed (see [docs/testing.md](docs/testing.md#skipped-jobs)). Tests and builds need no secrets.

### Database migrations

New migrations reach the hosted database on their own: `db-migrate.yml` runs `supabase db push` when a change to `supabase/migrations/` merges to `main`. Run by hand from the Actions tab, it only lists what would run unless you tick **Apply**. Vercel deploys the code at the same time, in either order, so:

- A migration goes in its own PR, merged (and applied) before the PR with code that needs it.
- It must also work with the code already live: add columns, tables or constraints the old code tolerates first, and remove things in a later PR.
- A migration already on `main` is never edited; add a new one. New migrations are dated after the latest one on `main` (rename yours if another merged first). The database tests check both on every PR (`scripts/check-migrations.sh`), and `db-migrate.yml` checks again against the previous `main` before applying, in case another migration merged in between; update a migration PR's branch before merging it.

It reads one secret from the `production` environment (**Settings → Environments → production**; limit its deployment branches to `main`): `SUPABASE_DB_URL`, the **Session pooler** connection string (port 5432, not the transaction pooler on 6543) from the project's **Connect** dialog, with the database password filled in (URL-encode any special characters in it). The session pooler is used because GitHub's runners have no IPv6, which the direct database host needs.

## Project structure

```
src/
  app/          Routes and API handlers (reading, readings, feedback, auth callback)
  components/   Cards, intention flow, reading display, journal, sign-in, UI
  constants/    Card data, descriptions and lessons
  contexts/     Auth and language providers
  hooks/        The reading flow, saving, Back between a reading's steps, the leave warning
  lib/          Supabase and Gemini clients, validation, rate limiting, translations
  proxy.ts      Content-Security-Policy, Supabase session refresh and the private-page guard
supabase/
  migrations/   Readings and lesson progress tables, RLS policies, shape checks, limits, keep-alive function
  tests/        pgTAP tests
e2e/            Playwright tests, guest and signed-in
scripts/        Card images, icons, CI helpers
docs/           Quota handling, Supabase Auth setup, testing, QA and audit reports
```

## Technical decisions

- **The database enforces its own rules.** A signed-in reader can write through the Supabase API directly, past the app's validation, so Postgres has row-level security, checks on what a reading can hold, and limits of 30 saves an hour and 1,000 kept readings. The trade-off: the shape is described twice, in SQL and in zod, and the two have to be kept in step.
- **Strict on input, lenient on model output.** Every request is validated with zod. Gemini's answer is truncated and filled in where it can be, so a slightly-off reading still renders, at the price of sometimes cutting text. Stored rows are parsed again before they are shown.
- **Rate limits with an optional shared store.** Per-IP limits and a cap on Gemini calls keep the app inside the free tier. With Upstash Redis configured they hold across serverless instances; without it, or when it is down, each instance counts in memory, so a store outage loosens the limits instead of breaking readings. Per-account limits are always in memory. Details in [docs/ai-quota.md](docs/ai-quota.md).
- **A nonce-based Content-Security-Policy.** Supabase keeps the session in cookies that JavaScript can read, so `src/proxy.ts` gives every page a policy with a fresh nonce. The cost is that pages are rendered on each request instead of served static. Every end-to-end test fails if the policy blocks anything.
- **One guard for private pages.** `src/proxy.ts` sends signed-out visitors of the pages listed in `src/lib/private-pages.ts` (today `/journal`) to `/sign-in?next=<page>` (or `/es/sign-in`) with a 307, reusing the session refresh's `getUser()`. Making a page private is one line in that list. `next` is checked again on the sign-in page, which only returns to same-origin paths. The pages keep their own check as a backstop, and row-level security protects the data either way.
- **The URL decides the language.** Every page exists at `/path` (English) and `/es/path` (Spanish), so one URL is always one language. `src/proxy.ts` rewrites `/es/...` to the same page and passes the language to the render in the `x-veyra-language` request header (`getRequestLanguage()` reads it), and `localizedHref()` / `LocalizedLink` keep the prefix on internal links. A first visit to an unprefixed page from a browser that asks for Spanish, with no saved choice, gets a temporary redirect to `/es`; the footer switcher saves the choice in a cookie, which only stops that redirect, and goes to the same page under the other prefix. API routes, `/auth/callback`, files and metadata routes have no prefix (`/es/sitemap.xml` is a 404). The trade-off: the language header can be forged by a client, which only changes that client's own response. The proxy accepts it because Next.js can run the proxy a second time on the rewritten path, with the header the first run set: on Vercel it runs once, but on a server started with an explicit hostname (`next start -H 127.0.0.1`, as the end-to-end tests do) Next.js sends the rewrite as a second request.
- **SEO per language.** Each public page's canonical URL is its own language's URL (`/cards/the-fool` or `/es/cards/the-fool`, no query string), with `hreflang` alternates for `en`, `es` and `x-default` (English). `src/lib/alternates.ts` builds these, plus `og:url`/`og:locale`; the JSON-LD (`inLanguage`, breadcrumb and article URLs) uses the same localized URLs. `src/app/sitemap.ts` lists both languages for every page with their alternates, and `src/app/robots.ts` allows the same paths under `/es` and blocks only `/api/`. Pages that shouldn't be in search results (reading, feedback, sign-in, journal) say `noindex` instead of being blocked, because a blocked page can still be listed as a bare URL.
- **A reducer for the reading flow.** `src/hooks/useReading.ts` models it as phases (intention, drawing, loading, result, error). The async steps live outside the reducer, so each branch is tested with a plain `dispatch`; the wiring between them is mostly covered by the end-to-end tests.

## Card images

All 78 card images are scans of the original 1909 Rider-Waite deck, illustrated by Pamela Colman Smith under the direction of A. E. Waite. The scans are in the public domain and come from Wikimedia Commons ([Category:Rider-Waite tarot deck (Roses & Lilies)](https://commons.wikimedia.org/wiki/Category:Rider-Waite_tarot_deck_(Roses_%26_Lilies))). `scripts/download-card-images.sh` fetches them and resizes them for the web (350x600 JPEG, padded rather than stretched). It needs `curl` and Python 3 with Pillow.

Later recoloured editions of this deck (for example the 1971 U.S. Games version) are still under copyright, so only replace these images with scans of the 1909 printing.

## App icons

The favicon (`src/app/favicon.ico`, `src/app/icon.svg`), the Apple touch icon (`src/app/apple-icon.png`) and the manifest icons (`public/icons/`) are the bone morning star over indigo water, on ink. Below 32 px (the favicon) the star sits over a plain band of indigo. `node scripts/generate-icons.mjs` regenerates them all from the sources in [`docs/brand/`](docs/brand/README.md) with `sharp`, which Next.js already installs. The web app manifest is `src/app/manifest.ts`, served at `/manifest.webmanifest`.

## License

Code is released under the [MIT License](LICENSE). The card images are public domain (see above).

## A note on intent

Lucero Tarot treats tarot as a reflective writing prompt. It does not predict the future, and it isn't a substitute for professional advice.
