# Veyra

A bilingual (English / Spanish) tarot app for self-reflection, not fortune-telling.

Live: https://veyra-one.vercel.app/

You set an intention, draw three cards, and get a reading that uses tarot symbolism as a mirror for how you feel right now. Every reading ends with reflection questions and small actions. Signed-in users can keep their readings in a personal journal.

![Three revealed Major Arcana cards (Strength, Justice, The High Priestess) in the Past, Present and Future positions, with a Get My Reading button](docs/images/veyra-reading.png)

## Features

- **Intention first.** Start an open reading with no question, or write your own question.
- **Three-card readings.** Cards are drawn from the 22 Major Arcana and interpreted by Gemini with a system prompt that rules out predictions and supernatural claims. The output is structured JSON: title, per-card interpretations, reflection questions, actions and a closing note.
- **Reading journal.** Sign in with Supabase Auth (email or Google) to save, revisit and delete past readings. Row-level security keeps each user's readings private. A forgotten password can be reset by email from the sign-in window.
- **Card library.** Browse all 78 cards with extended descriptions.
- **Bilingual UI.** Switch between English and Spanish at any time using the footer.
- **Feedback form.** Open it from the footer to send feedback through Resend.
- **Abuse limits.** API routes validate input with zod, cap free-text length and rate-limit the Gemini and feedback endpoints per IP and saves per account. Stored readings are parsed before they are shown. Gemini calls also share an instance-wide cap sized for the free tier; see [docs/ai-quota.md](docs/ai-quota.md).
- **Removed for now.** Readings draw from the 22 major arcana only. The reading from the full 78-card deck, the one-card quick read, curated questions and AI-suggested questions were hidden in [#23](https://github.com/josefinaestevez/veyra/issues/23) and removed in [#81](https://github.com/josefinaestevez/veyra/issues/81). Recover them from the git tag `pre-remove-hidden-features`.

## Key decisions

- **A reducer for the reading flow.** `src/hooks/useReading.ts` models the flow as phases (intention, drawing, loading, result, error). The async steps live outside the hook, so each branch is tested with a plain `dispatch`, and every request can be aborted or times out.
- **Quota handling is explicit.** One retry, a shared deadline and an instance-wide call cap keep the app inside the Gemini free tier; running out shows a calm "try again in a minute" message instead of an error. Details in [docs/ai-quota.md](docs/ai-quota.md).
- **Privacy and limits in the database.** Row-level security on `readings`, plus checks on what a reading can hold and limits of 30 saves an hour and 1,000 kept readings per reader, since a signed-in reader can write through the Supabase API directly, past the app's validation. Tested with pgTAP against a local Postgres.
- **A strict Content-Security-Policy.** Supabase keeps the session in cookies that JavaScript can read, so `src/proxy.ts` gives every page a policy with a fresh nonce: only Next.js's own scripts run, and the browser only talks to the app and Supabase. Every end-to-end test fails if the policy blocks anything.
- **Validate at the edges.** zod schemas on every request, and a lenient schema for model output so a slightly-off answer still renders.
- **Tested end to end.** Vitest for the logic, Playwright for the guest and signed-in flows (the latter against a local Supabase), and axe-core on every step of the reading. See [docs/testing.md](docs/testing.md).

## Stack

- [Next.js 16](https://nextjs.org) (App Router), React 19, TypeScript
- Tailwind CSS 4
- [Supabase](https://supabase.com) for auth and Postgres
- Google Gemini (`gemini-3.5-flash-lite`) via `@google/genai`
- Resend for feedback email
- Deployed on Vercel
- Shared [Veyra and Phase UI package](https://www.npmjs.com/package/@josefinaestevez/ui) for the palette, typography and common components. Veyra loads its Tailwind theme in `src/app/globals.css` and supplies Cormorant Garamond and Inter through `next/font` in `src/app/layout.tsx`.

## Project structure

```
src/
  app/            Routes and API handlers (reading, readings, feedback)
  components/     Cards, intention flow, reading display, journal, UI
  constants/      Card data, descriptions
  contexts/       Auth and language providers
  lib/            Supabase clients, Gemini client, validation, rate limiting, API helpers, translations
supabase/
  migrations/     Database schema (readings table, RLS policies, shape checks, save limits)
scripts/          One-off asset scripts
docs/             Quota handling, Supabase Auth setup, testing details, QA and audit reports
```

## Running locally

Use Node 26, the version in `.nvmrc` (`nvm use` picks it up).

1. Install dependencies:

   ```bash
   npm install
   ```

2. Copy `.env.example` to `.env.local` and fill it in:

   | Variable | Required | Purpose |
   | --- | --- | --- |
   | `NEXT_PUBLIC_SUPABASE_URL` | yes | Supabase project URL |
   | `NEXT_PUBLIC_SUPABASE_ANON_KEY` | yes | Supabase anon key |
   | `GEMINI_API_KEY` | yes | Readings |
   | `RESEND_API_KEY` | no | Feedback email; the form returns 503 without it |
   | `FEEDBACK_TO_EMAIL` | no | Where feedback is sent |
   | `NEXT_PUBLIC_URL` | no | Base URL for metadata, sitemap and robots, e.g. `http://localhost:3000` |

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

## Tests and CI

```bash
npm run lint
npm run typecheck
npm test              # Vitest unit tests, including the API route tests (Supabase is faked)
npm run test:coverage # the same with coverage thresholds, as CI runs it
npm run test:e2e      # Playwright guest flows, with axe accessibility checks
npm run test:e2e:auth # Playwright signed-in flows, against a local Supabase (needs Docker)
npm run build
```

GitHub Actions runs on Node 26 (from `.nvmrc`): lint, type-check, coverage and build on every push to `main` and on pull requests; the database tests and both Playwright suites on pull requests (`.github/workflows/`). None of these need secrets.

New migrations reach the hosted database on their own: `db-migrate.yml` runs `supabase db push` when a change to `supabase/migrations/` merges to `main`. Run by hand from the Actions tab, it only lists what would run unless you tick **Apply**. Vercel deploys the code at the same time, in either order, so:

- A migration goes in its own PR, merged (and applied) before the PR with code that needs it.
- It must also work with the code already live: add columns, tables or constraints the old code tolerates first, and remove things in a later PR.
- A migration already on `main` is never edited; add a new one. New migrations are dated after the latest one on `main` (rename yours if another merged first). The database tests check both on every PR (`scripts/check-migrations.sh`), and `db-migrate.yml` checks again against the previous `main` before applying, in case another migration merged in between; update a migration PR's branch before merging it.

It reads one secret from the `production` environment (**Settings → Environments → production**; limit its deployment branches to `main`): `SUPABASE_DB_URL`, the **Session pooler** connection string (port 5432, not the transaction pooler on 6543) from the project's **Connect** dialog, with the database password filled in (URL-encode any special characters in it). The session pooler is used because GitHub's runners have no IPv6, which the direct database host needs.

## Card images

All 78 card images are scans of the original 1909 Rider-Waite deck, illustrated by Pamela Colman Smith under the direction of A. E. Waite. The scans are in the public domain and come from Wikimedia Commons ([Category:Rider-Waite tarot deck (Roses & Lilies)](https://commons.wikimedia.org/wiki/Category:Rider-Waite_tarot_deck_(Roses_%26_Lilies))). `scripts/download-card-images.sh` fetches them and resizes them for the web (350x600 JPEG, padded rather than stretched). It needs `curl` and Python 3 with Pillow.

Later recoloured editions of this deck (for example the 1971 U.S. Games version) are still under copyright, so only replace these images with scans of the 1909 printing.

## App icons

The favicon (`src/app/favicon.ico`, `src/app/icon.svg`), the Apple touch icon (`src/app/apple-icon.png`) and the manifest icons (`public/icons/`) are the violet ✦ on the dark background. `node scripts/generate-icons.mjs` regenerates them all with `sharp`, which Next.js already installs. The web app manifest is `src/app/manifest.ts`, served at `/manifest.webmanifest`.

## License

Code is released under the [MIT License](LICENSE). The card images are public domain (see above).

## A note on intent

Veyra treats tarot as a reflective writing prompt. It does not predict the future, and it isn't a substitute for professional advice.
