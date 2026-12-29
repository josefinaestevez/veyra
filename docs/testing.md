# Tests and CI

Summary and commands are in the [README](../README.md#tests-and-ci); this page has the details.

## Coverage

```bash
npm run test:coverage   # the Vitest suite with v8 coverage; HTML report in coverage/index.html
```

`vitest.config.mts` measures every file under `src`, so untested files count as 0% instead of being left out. It leaves out the tests and their helpers (`src/test/`), the type-only `src/types/`, and `src/constants/`, which holds the card data and other large constant tables. The run fails below these thresholds, set a little under the last measured numbers:

| Scope | Statements | Branches | Functions | Lines |
| --- | --- | --- | --- | --- |
| All of `src` | 50% | 50% | 44% | 48% |
| `src/lib` | 91% | 91% | 86% | 92% |

The React pages and components are covered by the Playwright tests rather than by Vitest, which is why the overall numbers are much lower than `src/lib`. Hooks are the exception. A hook tested through React runs in jsdom (`// @vitest-environment jsdom` at the top of the file) with `renderHook` from Testing Library, as `src/hooks/useSaveReading.test.ts` does; logic pulled out of a hook into plain functions is tested in the default node environment, as `src/hooks/useReading.test.ts` does. Raise the thresholds when coverage goes up. In CI, the `check` job writes a coverage table to the job summary and uploads the HTML and lcov report as the `coverage-report` artifact.

## Database tests

The row-level security policies on `readings` are tested with [pgTAP](https://pgtap.org) in `supabase/tests/`. They check that a user can only see, add and delete their own readings, that nobody can update a reading, and that a signed-out visitor gets no rows. They also pin the policies themselves (for signed-in users only, reading `auth.uid()` once per query) and the journal's index on `(user_id, created_at desc, id desc)`. `readings_constraints.test.sql` checks what the database accepts from a reader writing directly through the Supabase API: 1, 2, 3 or 7 cards (the spread sizes) up to 4 KB, each an object with a text card id and position, a reading object with its text fields and lists, up to 64 KB (the largest the app can produce is saved), an intention up to 500 characters, a save time set by the database, at most 30 saves an hour per reader (`PT429`, HTTP 429), counted in a log that deleting readings doesn't reduce, and at most 1,000 kept readings (`PT409`, HTTP 409). `lesson_progress_rls.test.sql` does the same for the lessons a reader has marked as done (own rows only, no update, the shape of a lesson id, and at most 100 rows a reader, `PT409`, HTTP 409). They run against a local Supabase database in Docker, never against the hosted project:

```bash
npx supabase db start   # local Postgres with the migrations applied (needs Docker)
npx supabase test db    # run the pgTAP tests
npx supabase stop       # when you're done
```

After changing a migration, run `npx supabase db reset` before `test db` so the local database picks it up. The `Database tests` workflow (`.github/workflows/db-tests.yml`) runs the same commands on pull requests.

## End-to-end tests

Playwright smoke tests in `e2e/` drive the guest flows in Chromium: the home page, the reading flow (own question and open reading, in English and Spanish, through draw, reveal and reading), the Gemini error and busy states, the card browser and a card page, the language switch (it moves between `/cards` and `/es/cards`), the `/es` URLs and their links, and the first-visit redirect of a Spanish browser to `/es`, which stops once English is chosen. Specs that need Spanish go to `/es/...` URLs or use the switcher. Every test, guest and signed in, also fails on an uncaught page error or on anything the Content-Security-Policy blocks (the `cspViolations` fixture in `e2e/fixtures.ts`), so a new script, style or connection the policy doesn't allow shows up in CI.

```bash
npx playwright install chromium   # once
npm run test:e2e                  # builds the app and runs the suite
npx playwright show-report        # open the HTML report after a run
```

`playwright.config.ts` builds the app and serves it with `next start` on port 3100 (set `E2E_PORT` to change it; the port must be free). The build goes to the usual `.next` folder with the dummy values below baked in, so run `npm run build` again before using `npm start` with your real keys. The app gets dummy Supabase and Gemini values, so no `.env.local` is needed and no real service is called: Gemini is faked by intercepting `/api/reading` in the browser (`e2e/fixtures.ts`), and guest flows never reach Supabase.

Accessibility is checked with [axe-core](https://github.com/dequelabs/axe-core) in the same suite (`e2e/axe.ts`). `e2e/a11y.spec.ts` runs it, in English and Spanish, on the home page, the card library and a card page, the feedback page before and after sending, the 404 pages, the signed-out journal pages, the sign-in window's password reset view and the signed-out reset page, and every step of a reading; `e2e/signed-in/a11y.spec.ts` runs it on the journal and a journal entry. A step fails on any serious or critical violation and on the heading and landmark rules (one `main`, one `h1`, no skipped heading levels). Set `AXE_LOG=1` to print every violation, whatever its impact.

CI runs the suite in a separate workflow (`.github/workflows/e2e.yml`) with 4 workers (GitHub's runners for public repos have 4 vCPUs; locally Playwright picks the number), and uploads the Playwright report and traces as an artifact when it fails. CI caches Playwright's browsers and installs only Chromium's headless shell (`npx playwright install --only-shell chromium`), without `--with-deps`, because the `ubuntu-latest` image already has Chromium's system libraries.

### Signed-in flows

`e2e/signed-in/` covers signing in, saving a reading (also while signed out, then signing in, and on return from a sign-in that left the page), the journal list and an entry (with its long interpretations), removing a reading, signing in from a journal page while signed out, marking a lesson as done and undoing it (kept across reloads, in both languages, and undone when it can't be saved), signing out, the sign-in window's errors (wrong password, an email that already has an account), and password reset (asking for the link, opening it from the email, choosing a new password, then signing in with it but not with the old one; a used, invalid or expired link; and the new password form's errors). These tests run against a local Supabase in Docker, never the hosted project, and check the database as well as the screen:

```bash
npm run supabase:start  # npx supabase start without the services the app doesn't use
npm run test:e2e:auth   # builds the app against the local stack and runs e2e/signed-in
npx supabase stop       # when you're done
```

A plain `npx supabase start` works too; `supabase:start`'s `-x` list only skips services the app doesn't use. Don't skip `mailpit`: it is the local mail catcher, and the password reset test reads the reset email from its API. `playwright.signed-in.config.ts` reads the local URL, anon key, service role key and Mailpit URL from `npx supabase status -o env` (or from `E2E_SUPABASE_URL`, `E2E_SUPABASE_ANON_KEY`, `E2E_SUPABASE_SERVICE_ROLE_KEY` and `E2E_SUPABASE_MAIL_URL`) and refuses any URL that isn't `127.0.0.1` or `localhost`. The browser opens the app on `localhost`, not `127.0.0.1`, because the proxy's redirects to the sign-in page go to `localhost` under `next start` and the session cookie has to be for that host; `supabase/config.toml` allows `http://localhost:*/auth/callback**` as a redirect URL for that reason. The local stack sends reset emails at most once a second per address (`max_frequency`), and its hourly email limit only applies with a custom SMTP server, so the test can run again right away. Each test creates its own user with the local admin API (email confirmation is off in `supabase/config.toml`) and deletes it afterwards, along with its readings. Gemini is faked as in the guest suite. Both suites build into `.next`, so don't run them at the same time.

The `e2e (signed in, local Supabase)` job in `.github/workflows/e2e.yml` runs the same steps on pull requests, also with 4 workers (each test has its own user, so tests can run in parallel). It starts Supabase in the background right after installing the Supabase CLI (the version in `package-lock.json`), so the Docker image pulls overlap `npm ci` and the browser install, and waits for it before the tests.

### Skipped jobs

On pull requests, `.github/workflows/changes.yml` lists the PR's files, and the jobs skip what those files can't affect. A PR that only changes Markdown, `docs/` or `LICENSE` (a renamed file counts by both its names; an empty or incomplete file list runs everything) skips `check` and both Playwright jobs, and the database tests only run when the PR changes `supabase/`, `package.json` or `package-lock.json` (the Supabase CLI version), `scripts/check-migrations.sh`, `db-tests.yml` or `changes.yml`. A skipped job counts as passing, so the required checks still pass; if `changes` itself fails, everything runs. Don't add a workflow-level `paths-ignore` for this, because required checks would then stay pending, and don't rename the jobs the `main` ruleset requires (`check`, `e2e`, `e2e (signed in, local Supabase)`, `Database tests (pgTAP)`).
