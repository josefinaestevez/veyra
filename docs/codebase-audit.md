# Codebase audit: Veyra

2026-12-14, `main` at `f13aead` (line numbers refer to that commit). Analysis only. Replaces the 2026-12-10 report, whose findings (#214–#219) are all closed. This pass focuses on what shipped since and had no review yet: reading types and the step-by-step reading (#230–#243), the course's later phases and rewards (#228, #238, #244), account deletion with the Supabase secret key (#247), Sign in with Apple (#249) and the template sync (#252). The rest of the app was re-read for regressions only. Findings are filed as P2 issues #254–#258. The hosted database was checked too (grants, policies, Supabase's security and performance advisors), read-only.

Open issues not repeated here: #248 (revoke Apple tokens when an account is deleted), #251 (Apple set-up), #250 (rename to Lucero), #227, #223 and #7.

## 1. Snapshot

Next.js 16.5 (App Router, `proxy.ts`), React 19.3, TypeScript (strict), Tailwind 4 with `@josefinaestevez/ui` 0.6, Supabase (auth with email, Google and Apple; Postgres with RLS, insert triggers and pgTAP tests), Gemini through `@google/genai`, Resend, Upstash Redis for shared rate limits, zod at every boundary, Vercel. 144 files changed since the last audit (+7,300 lines, much of it lesson content). 49 unit-test files with 1,098 tests, 13 guest and 8 signed-in e2e specs. Lint, typecheck, `format:check`, unit tests and `next build` pass; `npm audit` reports 0 vulnerabilities.

The new server-side admin-key route is done right: the secret key lives in one server-only module, the route checks the session with `getUser()` (not the cookie alone), refuses cross-site requests, rate-limits only signed-in callers, and both user tables cascade on delete. What this pass found sits around it rather than in it. The `readings` table still carries Postgres's default "everything" grants (including `TRUNCATE`, which RLS doesn't cover), although `lesson_progress` was tightened in #242. And every API route answers 401 when Supabase Auth is briefly down, which the browser takes as "signed out" and acts on. Nothing is exploitable through the app's API today.

An interviewer would notice:

- 👍 Account deletion: a small route, a confirmation that lists what is lost, idempotent retries (a lost 200 followed by a 401 still ends signed out), Apple relay addresses explained in the UI.
- 👍 Spreads checked on the server (`spreadIssue` in zod and a matching database check constraint for 1, 3 and 7 cards), and a prompt that counts the spread's balance in code instead of asking the model.
- 👎 Reading a 7-card spread one card at a time, then pressing the phone's Back button to go to the previous card, leaves the page and loses the reading (F3).

## 2. Findings

| ID  | Issue | Area                | Finding                                                                                                      | Location                                                                                               | Severity | Effort |
| --- | ----- | ------------------- | ------------------------------------------------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------ | -------- | ------ |
| F1  | #254 | Security (database) | `readings` grants every privilege to `anon` and `authenticated`, including `TRUNCATE` and `UPDATE`             | `supabase/migrations/20260320171408_create_readings_table.sql`; compare `20261212090000_lesson_progress_grants.sql` | Med      | S      |
| F2  | #255 | Error handling      | API routes answer 401 when Supabase Auth can't answer, and the browser signs the reader out on a 401           | `src/app/api/*/route.ts` (7 handlers, e.g. `account/route.ts:24`); `LessonProgressProvider.tsx:68`, `:110`; `PracticeRhythm.tsx:27`; `DeleteAccount.tsx:36` | Med      | S      |
| F3  | #256 | UX                  | Browser Back during a step-by-step reading leaves the reading instead of going back a card                     | `src/components/reading/ReadingFlow.tsx:77-100`; `src/hooks/useLeaveWarning.ts:8`                       | Med      | M      |
| F4  | #257 | Security (structure) | The secret-key client has no `server-only` guard                                                             | `src/lib/supabase/admin.ts:1`                                                                           | Low      | S      |
| F5  | #258 | Security (config)   | Supabase's leaked-password check is off                                                                       | Supabase dashboard, Authentication → Passwords; `docs/supabase-auth.md`                                | Low      | S      |

Checked and not a finding:

- **The admin-key route** (`api/account/route.ts`). `SUPABASE_SECRET_KEY` is read only in `lib/supabase/admin.ts`, has no `NEXT_PUBLIC_` prefix, is in `.env.example` and the README, and no file in `.next/static` mentions it or the admin client. The route deletes only `user.id` from the server's `getUser()`, never an id from the request. `isSameOrigin` checks `Sec-Fetch-Site` and falls back to `Origin` against the forwarded host. The limiter runs after the auth check, so strangers can't spend a shared IP's budget. `readings` and `lesson_progress` both reference `auth.users` with `on delete cascade`, and there is no Storage bucket to clean up. Unit tests cover each branch, and `e2e/signed-in/account.spec.ts` deletes a real local account.
- **No re-authentication before deleting.** Supabase has no "recent sign-in" check for the admin API. A stolen session can already delete every reading one by one through RLS, so asking for the password again would add little, and Google and Apple accounts have none to ask for. The confirmation dialog is the right weight.
- **Apple.** The client secret's 6-month expiry and its renewal are in `docs/supabase-auth.md:54`. Token revocation on delete is #248. The button only shows with `NEXT_PUBLIC_APPLE_SIGN_IN=true`.
- **Auth callback and sign-in page.** `next` goes through `safeRedirectPath` in the callback and again on the sign-in page; Apple's return uses the same callback, so it adds no new redirect surface.
- **Supabase advisors.** "RLS enabled, no policy" on `private.reading_saves` is intended (only the security-definer trigger writes it). The unused `readings_user_created_idx` is low traffic, not a wrong index: the journal orders by `created_at` per user. GraphQL visibility of the two tables goes away for `anon` with F1.
- **Previous findings.** The card and lesson share images are static now (`○ /opengraph-image` in the build), `/es/sitemap.xml` is a 404, and the proxy comment matches the code.

## 3. Details

### F1. `readings` keeps the default "everything" grants

**Problem.** On the hosted database, `information_schema.role_table_grants` shows:

| Table             | `anon`                                                       | `authenticated`                                              |
| ----------------- | ------------------------------------------------------------ | ------------------------------------------------------------ |
| `readings`        | DELETE, INSERT, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE | DELETE, INSERT, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE |
| `lesson_progress` | none                                                         | DELETE, INSERT, SELECT                                       |

`readings` was created in March, when the project still granted everything by default; #242 fixed `lesson_progress` by granting exactly what the app uses, but `readings` was never brought in line. RLS keeps rows private (policies exist only for `authenticated`, for select, insert and delete), but **`TRUNCATE` isn't subject to RLS**: any SQL path that ever runs as `anon` or `authenticated` (a `security invoker` function with dynamic SQL, a future RPC, a Postgres extension that exposes SQL) could empty every reader's journal at once. The Supabase advisor also flags `readings` as visible in the GraphQL schema to anyone with the anon key.

**Why it matters.** Not reachable today: PostgREST and pg_graphql don't expose `TRUNCATE`, and `UPDATE` has no policy. But least privilege is cheap here, the sibling table already follows it, and "why can `anon` truncate your main table?" is an easy interview question.

**Fix.** A migration that mirrors #242, plus the same three pgTAP assertions in `supabase/tests/readings_rls.test.sql`:

```sql
-- readings: grant exactly what the app does (read, add, remove; never update).
-- anon gets nothing: the policies are for authenticated only. service_role is
-- used by the e2e fixtures and by account deletion's cascade.
revoke all on table public.readings from anon, authenticated, service_role;
grant select, insert, delete on table public.readings to authenticated;
grant select, insert, delete on table public.readings to service_role;
```

Check first that nothing updates a reading (`grep -rn "from(\"readings\")" src e2e`: only select, insert and delete today). The cascade from `auth.users` runs as the table owner, so it doesn't need `service_role` grants; the e2e fixtures do.

### F2. A Supabase Auth outage reads as "signed out"

**Problem.** Each API route does

```ts
const user = confirmedUser((await supabase.auth.getUser()).data.user);
if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
```

so a 5xx, timeout or 429 from Supabase Auth becomes a 401. The browser treats a 401 as a dead session: `LessonProgressProvider` and `PracticeRhythm` call `expireSession()`, which signs the reader out locally. On "Delete account", a 401 is read as "the account is already gone" (`DeleteAccount.tsx:36`): the reader is signed out, the journal sends them to sign in, and their account and readings are all still there, with nothing said.

The pages already handle this: `sessionState()` (`lib/supabase/session-state.ts`, #211) distinguishes `"signedOut"` from `"unknown"`, and the journal and lesson pages only redirect on the first. The API routes never adopted it.

**Why it matters.** A short Auth blip on `/learn` signs a reader out of the browser; on the account page it looks like a deletion that didn't happen. It also repeats the same three lines in seven handlers.

**Fix.** One helper next to `confirmedUser`, used by every route:

```ts
// lib/supabase/require-user.ts
/** The signed-in, confirmed user, or the response to send: 401 when signed out, 503 when Auth can't say. */
export async function requireUser(supabase: SupabaseClient): Promise<{ user: User } | { response: NextResponse }> {
  const { data, error } = await supabase.auth.getUser();
  const state = sessionState({ user: data.user, error });
  if (state === "signedIn") return { user: data.user! };
  return state === "signedOut"
    ? { response: NextResponse.json({ error: "Unauthorized" }, { status: 401 }) }
    : { response: NextResponse.json({ error: "Auth unavailable" }, { status: 503 }) };
}

// in a route
const auth = await requireUser(supabase);
if ("response" in auth) return auth.response;
```

The clients already show their generic error on any status other than 200 or 401, so they need no change. Add a route test per handler for the 503 (a `getUser` error with status 500).

### F3. Browser Back leaves a step-by-step reading

**Problem.** Since #241, a 3- or 7-card reading is read one card at a time. The step lives only in React state (`ReadingFlow.tsx:77`), so the browser has one history entry for the whole reading. On a phone, Back (or the swipe gesture) is the natural way to go to the previous card; it leaves `/reading` and the unsaved reading is gone. `useLeaveWarning` asks before links and reloads, but says itself that Back isn't covered (`useLeaveWarning.ts:8`). Before #241 that gap was rare; now the flow invites the gesture.

**Why it matters.** A reading costs a Gemini call and the daily per-IP budget (20 a day), and losing it to a Back press is the kind of thing a reviewer clicking through on a phone hits within a minute.

**Fix.** Give each step a history entry, same URL, so Back moves between steps and only leaves from the opening:

```ts
// ReadingResult: push on forward moves, follow the browser on Back/Forward
const goTo = (next: number) => {
  if (next > step) window.history.pushState({ ...window.history.state, readingStep: next }, "");
  else window.history.back(); // the in-page Back button uses the same entry
};
useEffect(() => {
  const onPop = (event: PopStateEvent) => setStep(event.state?.readingStep ?? 0);
  window.addEventListener("popstate", onPop);
  return () => window.removeEventListener("popstate", onPop);
}, []);
```

Keep Next's own `history.state` keys (spread it, as above; the App Router stores its tree there). "New reading" should go back to the first entry (`history.go(-step)`) before resetting. Add an e2e step: draw three cards, go forward twice, press `page.goBack()`, and expect card 1 with the reading still on screen.

### F4. The secret-key client has no `server-only` guard

**Problem.** `lib/supabase/admin.ts` is safe today because `SUPABASE_SECRET_KEY` isn't `NEXT_PUBLIC_`, so in a client bundle it would be `undefined` and the function would return null. But nothing stops a client component from importing it, and the failure would be a silent 503, not a build error.

**Fix.** One line, which the Next.js 16 docs recommend for exactly this (`docs/app/guides/data-security.md`); Next.js handles the import itself, no package needed:

```ts
import "server-only";
import { createClient, type SupabaseClient } from "@supabase/supabase-js";
```

If the lint rule for extraneous dependencies complains, add `server-only` to `dependencies`. `route.test.ts` mocks the module, so the tests are unaffected; check that Vitest resolves the import (add an alias to an empty file in `vitest.config.mts` if not).

### F5. Leaked-password protection is off

**Problem.** Supabase's security advisor reports that Auth doesn't check new passwords against HaveIBeenPwned. Email and password is one of three sign-in methods, with a 6-character minimum.

**Fix.** Turn it on in **Authentication → Passwords** if the plan offers it (Supabase lists it for Pro and up). If it doesn't, say so in `docs/supabase-auth.md` next to the password minimum, so the choice is documented rather than an advisor warning.

## 4. Quick wins

1. F4 (one import) · 2. F1 (one migration and three tests) · 3. F2 (one helper, seven call sites) · 4. F5 (a dashboard switch or a doc line)

## 5. Security summary

| Point                          | Status | Note                                                                                                                                                                                                               |
| ------------------------------ | ------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Secrets & config               | 🟡     | Public: Supabase URL and anon key, Ko-fi URL, Apple flag. Secret key, Gemini, Resend and Upstash are server-only; `.env*` ignored, `.env.example` complete. F4: no `server-only` guard on the secret-key module      |
| Dependencies & Actions         | 🟢     | `npm audit` 0 (runtime and dev); third-party actions pinned by SHA, workflows with read-only `permissions` (unchanged by the template sync); Dependabot with cooldown                                                                     |
| Authentication & authorization | 🟡     | Every data route checks `getUser()` on the server; account deletion uses only the session's own user id; RLS on both tables with pgTAP tests. F1: default grants on `readings`; F2: an Auth outage answers 401; F5 |
| Untrusted input                | 🟢     | zod on every body; spreads checked in zod and in a database constraint; the intention goes into the prompt JSON-quoted; redirects through `safeRedirectPath`                                                       |
| Browser hardening              | 🟢     | Nonce CSP with `strict-dynamic`, security headers, `Secure`/`SameSite=Lax` cookies; account deletion also checks `Sec-Fetch-Site`/`Origin`                                                                         |
| Errors & data exposure         | 🟢     | Generic errors to the client, details in server logs; hashed IPs in the limiter; limits on readings, feedback, saves and account deletion; sign-in limits are Supabase's own                                       |

## 6. Strengths

- **Account deletion** (#247): one server-only module for the secret key, a route of 30 lines with a test per branch, an e2e test against a real local account, and a client that treats a lost success as success. The UI says how the reader signed in and explains Apple relay addresses, as Apple's guidelines ask.
- **Reading types** (`lib/spreads.ts`): one table of spreads drives the picker, the draw, the prompt, the zod check and the database constraint; the prompt counts the spread's balance in code, and the model is told positions for the Horseshoe without being allowed to predict.
- **The step-by-step reading** moves focus to each step's heading, announces "ready" once in a live region, and keeps turned cards turned when going back.
- **Rewards without pressure** (`lib/practice-rhythm.ts`): weeks, not streaks, counted in the reader's own time zone from data already stored, and nothing shown when there's nothing kind to say (`docs/voice.md`).
- **Session state** (`sessionState`): pages tell "signed out" from "Auth is down" so an outage never bounces a reader. F2 extends the same idea to the API.

## 7. Proposed plan

| Batch                   | Findings | Notes                                                                                     |
| ----------------------- | -------- | ----------------------------------------------------------------------------------------- |
| 1. Database grants      | F1       | one migration plus pgTAP tests, in its own PR; `db-migrate.yml` applies it on merge |
| 2. Session on the API   | F2, F4   | `requireUser()` in the seven handlers, and the `server-only` line                          |
| 3. Back between cards   | F3       | history entries per step, plus an e2e test                                                 |
| 4. Password check       | F5       | dashboard setting, or a line in `docs/supabase-auth.md`                                    |
