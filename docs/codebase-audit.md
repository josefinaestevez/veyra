# Codebase audit: Veyra

2026-12-07, `main` at `815d140`, with the updated `/codebase-audit` (security and scalability). Analysis only. Replaces the 2026-12-06 report, triaged in #125: 8 of its 14 findings are fixed and the rest are open issues (#135, #137–#141).

## 1. Snapshot

Next.js 16.5 (App Router, `proxy.ts`), React 19, TypeScript (strict), Tailwind 4 with `@josefinaestevez/ui`, Supabase (auth, Postgres with RLS), Gemini through `@google/genai`, Resend for feedback, zod at every boundary, Vercel. About 7,600 lines of non-test TS/TSX (1,300 of them card data and 750 translations), 26 unit-test files with 696 tests, guest e2e and signed-in e2e against a local Supabase, pgTAP tests for RLS. Lint, typecheck and tests pass on Node 26; `npm audit`: 0 vulnerabilities.

Since the last audit the code has caught up with its own standards: the save flow is a hook, hidden features are gone from the UI, the language is known on the server, the journal pages by 20, and security headers and a privacy page are in place. What is left is at the edges: the database accepts whatever a signed-in user sends it directly, the journal query has no index, and the session cookies rely on the host for HTTPS.

An interviewer would notice:

- 👍 Careful async and abuse handling: shared timeout and abort, "busy" with `Retry-After`, per-IP and instance-wide caps, all explained in comments.
- 👍 Security tested where it lives: RLS in pgTAP, the redirect sanitizer, the auth callback, signed-in e2e against a real local Supabase.
- 👎 The `readings` table trusts its client: RLS checks the owner, but nothing checks the shape or size, and the API's zod schema can be bypassed (V1).

## 2. Findings

| ID  | Issue | Area        | Finding                                                                                                   | Location                                                                     | Severity | Effort |
| --- | ----- | ----------- | --------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------- | -------- | ------ |
| V1  | #142  | Security    | Readings bypass validation: direct inserts are allowed, the table has no constraints, saves are unlimited | `supabase/migrations/…_create_readings_table.sql`, `api/readings/route.ts:6` | Med      | M      |
| V2  | #143  | Scalability | The journal query has no index, and RLS calls `auth.uid()` per row                                        | `supabase/migrations/…_create_readings_table.sql:12-14`                      | Low      | S      |
| V3  | #144  | Security    | Session cookies are not `Secure` unless the host forces HTTPS                                             | `lib/supabase/server.ts`, `client.ts`, `proxy.ts`                            | Low      | S      |
| V4  | #145  | Security    | Dependabot has no cooldown                                                                                | `.github/dependabot.yml`                                                     | Low      | S      |

Already tracked, not repeated here: Content-Security-Policy (#135), the sign-up / sign-in tablist (#137), server-side translation of journal and card pages (#138), `useSaveReading` unit tests (#139), the leftover 1- and 2-card paths (#140), the `!` env assertions in `proxy.ts` (#141), adopting `@josefinaestevez/auth` (#7).

Checked and not a finding: the faded text colours (`text-arcana-accent/40`–`/60`, `text-arcana-mist/40`) are all decorative `✦` glyphs with `aria-hidden`, which the ui package allows.

## 3. Details

### V1. Readings bypass validation

**Problem.** `POST /api/readings` validates the body with `saveReadingRequestSchema` (three cards, bounded text) before inserting. But the browser has a Supabase client with the reader's session, and the RLS policy `insert own` only checks `auth.uid() = user_id`, so a signed-in user can insert any row straight through PostgREST: `reading` and `drawn_cards` are unconstrained `jsonb`, `intention` is unbounded `text`. The journal then reads rows back as `SavedReading` without parsing them (`journal/[id]/page.tsx:56`), so a malformed row breaks that reader's journal page. Neither path limits how many readings a user can save: the API route has no rate limit.

**Why it matters.** RLS keeps it to the user's own rows, so this isn't exploitable against others. But one account can fill the database with large rows, and "the API validates it" is not true of the data. It is the first question about a Supabase app: what stops a client from writing directly?

**Fix.** Make the database enforce the shape, then trust nothing on the way out:

```sql
alter table public.readings
  add constraint drawn_cards_is_spread check (jsonb_typeof(drawn_cards) = 'array' and jsonb_array_length(drawn_cards) between 1 and 3),
  add constraint reading_is_object check (jsonb_typeof(reading) = 'object' and pg_column_size(reading) < :max_bytes),
  add constraint intention_length check (char_length(intention) <= 500); -- MAX_INPUT_LENGTH
```

- **Spread size.** `spread` in `src/lib/schemas.ts` accepts 1 to 3 cards, and the journal already holds 1- and 2-card readings, so the check allows 1–3. Once #140 makes every new reading 3 cards, either keep 1–3 or tighten it to 3 with `not valid`, so old rows stay and new ones must have 3.
- **Reading size.** The cap has to fit what the schema lets through. Today that is about 156,000 characters (`MAX_TEXT_LENGTH` 4000 on 3 text fields, 3 two-field interpretations and three lists of up to 10), up to four bytes each, so a 64 KiB cap would reject readings the API accepts. Either tighten the zod limits first and derive `:max_bytes` from them (with a test that builds the largest valid reading and inserts it), or set the cap from today's limits.
- **Existing rows.** Check them before adding the constraints (a constraint fails on rows that break it); `not valid` plus a later `validate constraint` avoids that.
- **Fixtures.** `supabase/tests/readings_rls.test.sql` inserts `'[]'` and `'{}'`, and `e2e/signed-in/fixtures.ts` seeds 1-card readings; update them in the same PR, or the pgTAP and signed-in suites fail.

Add pgTAP tests that oversized and malformed inserts fail. Parse rows with the existing schema on read, so a bad row shows the entry error instead of crashing. Rate-limit `POST /api/readings` per user (the existing limiter, keyed by `user.id`). Direct inserts can only be capped in the database: a trigger, or revoke `insert` from `authenticated` and save through a `security definer` function.

### V2. Journal query without an index

**Problem.** The journal lists a user's readings newest first (`order created_at desc, id desc` plus `range`), filtered by RLS on `user_id`. There is no index on `user_id` (Postgres doesn't create one for a foreign key), so each page scans the table. The policies call `auth.uid()` directly, which Postgres evaluates per row; Supabase's guidance is `(select auth.uid())` so it is evaluated once.

**Fix.** One migration:

```sql
create index readings_user_created_idx on public.readings (user_id, created_at desc, id desc);
-- and recreate the three policies with (select auth.uid()) = user_id
```

The pgTAP RLS tests cover the policies; rerun them. Nothing breaks at today's size, which is why this is Low.

### V3. Session cookies without `Secure`

**Problem.** `lib/supabase/server.ts`, `client.ts` and the proxy create Supabase clients without `cookieOptions`, and `@supabase/ssr` doesn't set `Secure` by default. On `*.vercel.app`, HSTS preloading forces HTTPS, so the cookies never travel in clear there; on a custom domain without HSTS, one plain-http request would send them. `@josefinaestevez/auth` defaults to `Secure`, but its release is on hold (#7).

**Fix.** Until #7, make the cookies `Secure` in production and, outside it, whenever the browser used https (`X-Forwarded-Proto` on the server and in the proxy, `window.location` in the browser), with tests. A production build served over plain http then keeps its session only on `localhost`, where browsers accept `Secure` cookies; document that, since the signed-in end-to-end tests run `next start` on `http://localhost`. Adopting the auth package removes this code.

### V4. Dependabot cooldown

`dependabot.yml` proposes a version as soon as it is released. Add `cooldown: default-days: 7` to both ecosystems (security updates are exempt), as ui and auth do, so a malicious release is likely pulled before it reaches a PR. project-template#41 does the same for new repos.

## 4. Quick wins

1. V4 (four lines) · 2. V3 · 3. V2 (one migration)

## 5. Security summary

| Point                          | Status | Note                                                                                                                                                                              |
| ------------------------------ | ------ | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Secrets & config               | 🟢     | Only the Supabase URL and anon key are public; Gemini and Resend keys are server-only; `.env*` ignored, `.env.example` present                                                    |
| Dependencies & Actions         | 🟡     | V4. `npm audit` 0; checkouts drop the token; third-party actions pinned by SHA; workflows read-only and without secrets                                                           |
| Authentication & authorization | 🟡     | V1, V3. Server routes check `getUser()`; RLS on the only table, tested with pgTAP; no service-role key; production auth settings live in the Supabase dashboard (not checked here) |
| Untrusted input                | 🟢     | zod on every API body; `next=` through `safeRedirectPath`; no `dangerouslySetInnerHTML`; the intention reaches the prompt JSON-quoted                                              |
| Browser hardening              | 🟡     | Headers set (`nosniff`, `Referrer-Policy`, `Permissions-Policy`, `X-Frame-Options`); no CSP (#135); cookies V3                                                                     |
| Errors & data exposure         | 🟢     | Generic error responses, details only in server logs; cookieless analytics disclosed on the privacy page; the reading and feedback endpoints are rate-limited                     |

## 6. Strengths

- **State and async:** `readingReducer` with an exhaustive check, async flows outside the hook so each branch is tested with a plain `dispatch`, one timeout helper for every request.
- **Free-tier engineering:** per-IP limits plus an instance-wide sliding-window cap, "busy" handling with `Retry-After`, a client timeout longer than the server deadline, a lenient schema for model output.
- **The sign-in handoff:** a guest's reading survives an OAuth or email round trip (`pending-reading.ts`): a one-time code in the URL, TTLs matched to each flow, tied to the account, saved automatically at most once, and unit-tested without React.
- **Testing:** 696 unit tests with per-folder thresholds, e2e in English and Spanish with axe, signed-in e2e against a local Supabase, pgTAP for RLS.
- **Accessibility:** native `<dialog>` from the ui package, alerts for failures, focus moved to results, decorative glyphs hidden from assistive tech.

## 7. Proposed plan

| Batch                     | Findings | Notes                                                                     |
| ------------------------- | -------- | ------------------------------------------------------------------------- |
| 1. Quick hardening        | V3, V4   | one PR                                                                    |
| 2. Database               | V2, V1   | migrations with pgTAP tests; V1 with or after #140 (spread check)         |
| Then, from earlier issues | —        | #135 (CSP), #140, #137, #138, #139; #141 and #7 wait for the auth release |
