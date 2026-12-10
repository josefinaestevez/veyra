# QA: shared rate limits in Upstash Redis (PR #200, `a242f94`)

Date: 2026-12-10. Run after the merge, so the change was already in production.

**Verdict: ⚠️ Deploy with known issues.** The shared limits and the fallback work; one caller can still use up the app's whole Gemini budget.

**Follow-up:** finding 1 is fixed (3 readings a minute and 20 a day per IP) in the PR that adds this report. The other two are issues #201 and #202. The same PR gives the reading page its own message for a 429; #202 stays open for the feedback page.

## Change

- The Gemini cap (8/min, 200/day) and the per-IP limits on `/api/reading` and `/api/feedback` are counted in Upstash Redis (`src/lib/shared-limit.ts`), with in-memory fallback.
- `generateJson` now measures the model timeout after the budget check (`src/lib/gemini.ts`).
- One new sentence on the privacy page (EN/ES); test configs blank the store variables.
- Indirectly affected: reading flow, feedback form, privacy page. `/api/readings` still uses the in-memory limiter.
- Nothing unintended in the diff.

## Automated checks

| Check | Result |
| --- | --- |
| Lockfile (`npm ci --dry-run`) | pass |
| Lint, type-check, format | pass |
| Unit tests with coverage (893) | pass |
| Production build | pass |
| E2E guest (81) | pass |
| E2E signed in, local Supabase (33) | pass |

## Test cases

"Local" means two `next start` instances sharing a real Redis through a stand-in for Upstash's REST API, with a fake Gemini key (so an allowed reading answers 500).

| ID | Scenario | Priority | Type | Status |
| --- | --- | --- | --- | --- |
| T1 | Gemini per-minute cap holds across instances: 8 allowed, then 503 with `Retry-After` | must | auto (local) | pass |
| T2 | Feedback limit across instances: 5 allowed, then 429 | must | auto (local) | pass |
| T3 | Reading limit across instances: 10 allowed, then 429 | must | auto (local) | pass |
| T4 | Store answers 500: per-IP limits count in memory, warning logged | must | auto (local) | pass |
| T5 | Store never answers: same, each request about 1 s slower | must | auto (local) | pass |
| T6 | Gemini cap falls back to memory when the store fails | must | auto (unit) | pass |
| T7 | A blocked caller makes no more store calls | should | auto (local) | pass |
| T8 | No raw IP in the store's keys | must | auto (local) | pass |
| T9 | Callers without an IP share a tighter bucket | should | auto (unit) | pass |
| T10 | Daily cap of 200 | should | auto (script on Redis with small limits, during the PR; unit) | pass |
| T11 | Production pages load; privacy sentence shows in EN and ES | must | auto (production) | pass |
| T12 | Production `/api/feedback` and `/api/reading` return 429 past their limits (invalid bodies, no email or Gemini call) | must | auto (production) | pass |
| T13 | Production writes keys to Upstash | must | manual (owner) | pass |
| T14 | Preview uses a different Gemini key from Production | should | manual | not run |
| T15 | A real feedback message still arrives | should | manual | not run |
| T16 | Upstash command usage is far below the free quota after a day | nice | manual | not run |

Skipped: UI layout, accessibility and cross-browser (no UI change beyond one paragraph), bundle size (server-only code).

## Findings

### 1. One caller can use up the app's whole Gemini budget (Major)

- **Steps:** from one IP, send 8 valid readings a minute for 25 minutes.
- **Expected:** one caller cannot stop readings for everyone.
- **Actual (from the limits, not run):** the per-IP limit (10/min, no daily limit) is above the app-wide cap (8/min, 200/day), so every reader gets "busy" for up to 24 hours.
- **Cause:** `src/app/api/reading/route.ts` (`createIpLimit("reading", …)`). Not new: Google's free quota could already be spent this way. The shared cap now enforces it reliably.
- **Fix:** add a per-IP daily limit on readings (for example 20) and lower the per-minute one below 8.

### 2. A hanging store slows every request by about 1 s (Minor)

- **Cause:** `src/lib/shared-limit.ts` waits `STORE_TIMEOUT_MS` on each call, with no pause after a failure. A reading can wait about 2 s, 3 s with a retry.
- **Fix:** skip the store for a short while after a failure.

## Unrelated

- A per-IP 429 shows the generic error, not "try again in a minute", on the reading page (`src/lib/api.ts` only maps 503 `busy`) and the feedback page (Minor).

## Manual checklist

1. Vercel → Settings → Environment Variables: Preview's `GEMINI_API_KEY` belongs to a different Google project from Production's.
2. Send one message from `/feedback` on the live site and check it arrives (this QA run used up your IP's feedback limit for 10 minutes if you share its connection).
3. Tomorrow, check the command count in the Upstash console.
