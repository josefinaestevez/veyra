# QA: rate limit follow-ups (#203, #204, #205)

Date: 2026-12-10. Run after the merges (`a242f94..88758f7`), so the changes were already in production.

**Verdict: ✅ Ready.** The new limits, messages and store pause work; no bugs found.

## Change

- Readings are limited to 3 a minute and 20 a day per IP (`src/app/api/reading/route.ts`, `createIpLimit` now takes several windows).
- The reading and feedback pages say to wait when the app's own limit answers 429 (`src/lib/api.ts`, `src/app/feedback/page.tsx`).
- After 3 store failures in a row an instance skips the store for 30 seconds (`src/lib/shared-limit.ts`). This covers the Gemini cap too.
- Privacy sentence (EN/ES): the IP-derived code is kept up to a day.
- Indirectly affected: reading flow, feedback form, Gemini cap, privacy page. Nothing unintended in the diff.

## Automated checks

| Check | Result |
| --- | --- |
| Lockfile (`npm ci --dry-run`) | pass |
| Lint, type-check, format | pass |
| Unit tests (899) | pass |
| Production build | pass |
| E2E guest (83) | pass |
| E2E signed in, local Supabase (33) | pass |

## Test cases

"Local" means two `next start` instances sharing a real Redis through a stand-in for Upstash's REST API, with a fake Gemini key (so an allowed reading answers 500).

| ID | Scenario | Priority | Type | Status |
| --- | --- | --- | --- | --- |
| T1 | 3 readings a minute across instances, then 429 `Retry-After: 60` | must | auto (local) | pass |
| T2 | 21st reading of the day is refused with a long `Retry-After` | must | auto (local, daily count seeded in Redis) | pass |
| T3 | Refused calls are not counted in either window | must | auto (local) | pass |
| T4 | A refused reading makes no model call and uses no Gemini budget | must | auto (local) | pass |
| T5 | Store answers 500: per-minute limit holds in memory | must | auto (local) | pass |
| T6 | Store hangs: 3 requests wait 1 s, then the store is skipped; after 30 s the next request tries it again (sent one at a time; a burst would all try) | must | auto (local) | pass |
| T7 | Store recovers: limits are shared across instances again | must | auto (local) | pass |
| T8 | Daily limit also holds in memory | should | auto (unit) | pass |
| T9 | Reading page shows the limit message (EN/ES, 320 and 1280 px), focus on Try again | must | auto (browser, real server) | pass |
| T10 | Feedback page shows the limit message and keeps the text (EN/ES, 320 and 1280 px) | must | auto (browser, real server) | pass |
| T11 | Live pages load, privacy sentence updated, 4th reading request gets 429 (invalid bodies) | must | auto (production) | pass |
| T12 | Preview uses a different Gemini key from Production | should | manual | not run |
| T13 | A real feedback message still arrives | should | manual | not run |
| T14 | Upstash command usage is far below the free quota after a day | nice | manual | not run |

Skipped: Firefox and Safari (text-only UI change), bundle size (almost all server code).

## Findings

No bugs.

Known trade-off, from #203: failed and "busy" attempts count towards a reader's 20 a day.

## Test gap

No end-to-end test covers the reading page's limit message. Decided not to add one: unit tests cover how the 429 is recognised, the type check requires a message for it, and T9 checked it in a browser.

## Manual checklist

1. Vercel → Settings → Environment Variables: Preview's `GEMINI_API_KEY` belongs to a different Google project from Production's.
2. Send one message from `/feedback` on the live site and check it arrives.
3. Tomorrow, check the command count in the Upstash console.
