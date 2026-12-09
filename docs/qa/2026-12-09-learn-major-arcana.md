# QA: learning module, first slice (2026-12-09)

Branch `feat/learn-major-arcana` against `main` (PR #184). Issue: #182.

## Change summary

- New `/learn` (lesson list) and `/learn/[lesson]` (four hand-written lessons, EN and ES, from `src/constants/lessons.ts`) with a lesson not-found page. No AI, no persistence.
- The card browser is relabelled "The cards" / "Las cartas". The translation key `learn` became `cards`; the `/the-tarot` URLs are unchanged (migration tracked in #183).
- Header and home page gain a "Learn" link. The sitemap lists `/learn` and the lesson pages; `robots.ts` allows `/learn`.
- Indirectly affected: `translations.ts` (shared by every page, parity test), `Header.tsx` (every page with a header), card pages' titles and share titles, `NotFoundPage`/`CardNotFoundPage`, e2e specs that matched "The tarot".
- Nothing unintended in the diff: no debug logs, TODOs or leftover files.

## Automated checks

| Check | Result |
|---|---|
| Install (`npm ci --dry-run`) | Pass |
| Format (`npm run format:check`) | Pass |
| Lint | Pass |
| Type-check | Pass |
| Unit tests | Pass, 783 tests in 32 files |
| Production build | Pass, `/learn` and `/learn/[lesson]` are listed |
| E2E (`npm run test:e2e`, guest) | Pass, 55 tests |
| Code review (two rounds, medium) | Round 1: 2 nits. Round 2: one test bug (a voseo regex that missed accented words), fixed by removing that tone test as overkill; lookup shared and list keys fixed. |

The signed-in e2e suite (`test:e2e:auth`, needs local Supabase) was not run. This change doesn't touch auth or the database.

## Test plan and results

| ID | Scenario | Priority | Type | Status |
|---|---|---|---|---|
| H1 | Home, "Learn" link, list of 4 lessons, open one, sections and prompts visible | Must | auto (`learn.spec.ts`) | Pass |
| H2 | Next/previous lesson links; first lesson has only "next" | Must | auto | Pass |
| H3 | Card links in a lesson open the card page | Should | auto | Pass |
| H4 | Lesson 4 "Start a reading" links to `/reading` | Should | auto | Pass |
| L1 | Lessons, list, labels and title follow the selected language (ES) | Must | auto | Pass |
| L2 | Lessons have EN/ES parity, valid ids and card ids; tone is checked by reading (manual item 1) | Must | auto (`lessons.test.ts`) | Pass |
| L3 | Translation keys match between EN and ES | Must | auto | Pass |
| E1 | Unknown lesson id: 404 status, not-found page, link back to `/learn` | Must | auto | Pass |
| M1 | Page titles for `/learn`, a lesson, unknown lesson, and renamed card pages | Must | auto (`metadata.spec.ts`) | Pass |
| A1 | axe: lessons list, a lesson, unknown lesson (EN and ES) | Must | auto | Pass |
| R1 | Card browser, search, card page, Spanish names after the rename | Must | auto (`tarot.spec.ts`) | Pass |
| R2 | Leaving an unsaved reading by the header "The cards" link still asks first | Must | auto | Pass |
| R3 | Guest reading flow, journal-signed-out pages, not-found pages | Must | auto (existing suite) | Pass |
| U1 | No horizontal overflow at 375, 768 and 1280 px on `/`, `/learn`, a lesson, `/the-tarot` | Should | auto (script) | Pass |
| U2 | Header at 375 px: nav items wrap to a second row, no clipping | Should | auto (screenshot) | Pass |
| S1 | `sitemap.xml` has `/learn` and 4 lesson URLs; `robots.txt` allows `/learn` | Should | auto (curl on the built app) | Pass |
| K1 | Keyboard-only walk through a lesson, visible focus | Should | manual | Not run |
| P1 | Signed-in header (Learn, The cards, Journal, Sign out) fits at 375 px | Should | manual | Not run |
| X1 | Firefox and Safari render | Nice | manual | Not run |

Skipped: API, async and loading states, offline and retry, persisted state, performance. The lessons are static, server-rendered text with no requests of their own.

## Bugs found

None.

Code-review findings:

- Fixed: lesson lookup now shared through `getLesson`; content lists keyed by position; the automated Spanish tone test was removed (a regex list can't cover voseo; tone is checked by reading).
- Left: the sitemap entries have no `lastModified` (SEO only, same as other entries); an unknown card id in a lesson is dropped silently, guarded by the unit test.
- Separate: card and lesson pages have no share image (#185).

## Manual checklist (a few minutes)

1. Open `/learn` in EN, then switch to ES in the footer. Read each lesson once for tone and typos. Check that lesson 4's "Start a reading" opens `/reading`.
2. Tab through `/learn/what-tarot-is` with the keyboard. Every link needs a visible focus ring.
3. Sign in and check the header at 375 px (Learn, The cards, Journal, Sign out all visible).
4. Optional: open `/sitemap.xml` and `/robots.txt` on the deployed preview and look for the `/learn` entries (checked locally on the built app).
5. Optional: view `/learn` in Firefox and Safari.

## Unrelated issues noticed

None.

## Verdict

✅ Ready to deploy. Automated checks pass, no bugs were found, and the open items are manual confirmations.
