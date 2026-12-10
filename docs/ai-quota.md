# Quota-friendly AI calls

Each IP gets 3 reading requests a minute and 20 a day, and 5 feedback messages per 10 minutes. Every request counts, including ones that end without a reading (busy, error or timeout). On top of these per-IP limits, Gemini calls share an app-wide sliding-window cap of 8 per minute and 200 per day (`src/lib/gemini.ts`), sized for the Gemini free tier. Each call times out after 15 seconds, and each request gets at most one retry, whichever comes first: on malformed output, or 800 ms after a transient 503 `UNAVAILABLE` / 500 `INTERNAL` error. So the worst case is two model calls per request, and they share an 18-second deadline; a retry is only started if at least 5 seconds of it are left. Quota errors are never retried. When the cap or Google's quota is hit (429, `RESOURCE_EXHAUSTED`, or 402), or the model is still overloaded after the retry, the reading route returns 503 `{ "error": "busy" }` with a `Retry-After` header (30 seconds for an overloaded model), and the UI shows a calm "try again in a minute" message.

## Shared limits

The Gemini cap and the per-IP limits on `/api/reading` and `/api/feedback` are counted in Upstash Redis (`src/lib/shared-limit.ts`), so they hold across serverless instances. Keys are prefixed with `VERCEL_ENV`, so preview and local runs do not spend production's budget. That also means each environment gets its own Gemini cap: give Preview and Development a different `GEMINI_API_KEY` project from Production, or their calls add to production's Google quota without being counted against its cap. IP addresses are stored only as keyed hashes, and every key expires with its window.

Without the store's env vars, or when it fails or takes more than 1 second, each instance counts in memory instead, so requests keep working but the limits are per instance. After 3 failures in a row the instance leaves the store alone for 30 seconds, so an outage does not make every request wait for the timeout. Failures are logged as "Rate limit store unavailable", and a URL or token set without its partner as "Rate limit store half configured".

Each instance remembers a refusal until its retry time (up to 24 hours for the daily cap), so after deleting keys in Upstash to lift a block, redeploy too. The per-account limit on saved readings is always in memory.

**Setup:** in Vercel, add the Upstash for Redis integration (Marketplace, free plan) to the project and redeploy. It sets `KV_REST_API_URL` and `KV_REST_API_TOKEN`. Outside Vercel, set `UPSTASH_REDIS_REST_URL` and `UPSTASH_REDIS_REST_TOKEN`.

## Gemini free tier

The app is set up for the Gemini API free tier, which has low limits (roughly 10 requests per minute and a few hundred per day per project). On the free tier Google may use prompts and responses to improve its products, and human reviewers may read them, so the app asks users not to share sensitive personal details in their intentions. Use a paid tier if that is not acceptable.

## The hard ceiling is on Google's side

The app's caps are best effort: they fall back to per-instance counting if the shared store is missing or down, and per-IP limits do not stop a caller with many addresses. The only hard limit on spend or abuse is the one set on the Google project that owns `GEMINI_API_KEY`. See #189 (this section).

### Checklist (re-check when the key or project changes, or billing is enabled)

- Checked 2026-12-09 in AI Studio: every key (Veyra prod and dev, Phase prod and dev, one personal default project) is on the free tier, so Google enforces the quota and nothing can be charged. Veyra and Phase are separate projects with separate keys. Both Veyra keys are restricted to the Gemini API (Cloud Console → APIs & Services → Credentials, "Restrictions" column), checked the same day. Production uses `veyra-gemini-key-prod` (stated by the owner; Vercel hides the value, so it is not verified from the dashboard). Re-check if billing is ever enabled on a project.

- [x] **Know the tier.** In Google AI Studio, open the key's project and note whether billing is enabled. Free tier: Google enforces the quota and nothing is charged. Billing enabled: spend is uncapped unless you do the next two steps.
- [x] **One key per app.** Veyra and Phase each use their own key, ideally their own project, so one cannot exhaust the other's quota. Put the key in the host's environment variables only, never in the repo (`.env.example` is the template).
- [ ] **If billing is enabled, set a per-day request quota** (n/a while on the free tier) on the Generative Language API for that project in Google Cloud (IAM & Admin → Quotas). Pick a value comfortably above real traffic: the app's own cap is 200 requests a day.
- [ ] **If billing is enabled, set a budget alert** (n/a while on the free tier) in Google Cloud Billing → Budgets & alerts, with thresholds at 50%, 90% and 100% of a small monthly amount, emailed to you. A budget alert warns; it does not stop spend, so the quota above is the real brake.
- [x] **Restrict the key** to the Generative Language API in the Cloud console (API restrictions), so a leaked key can't be used for anything else.

### On a spike or a leaked key

1. **Create the replacement first.** In AI Studio or Google Cloud, create a new key for the project (restricted, as above). Doing this before revoking the old one keeps the outage to a single redeploy.
2. **Swap and redeploy.** Set it as `GEMINI_API_KEY` in the host's environment variables and redeploy (the app caches its client, so a redeploy is needed). Update the local `.env.local` too.
3. **Revoke the old key** (APIs & Services → Credentials → disable or delete). For a leaked key, do this as soon as you can, even before step 2: readings then fail with the generic "Could not generate a reading" error (a 500, because Google answers an invalid key with 400 or 403, which the app does not treat as quota trouble) until the redeploy finishes. Nothing else in the app depends on Gemini.
4. **Look at the cause.** Check the project's API metrics for the time window and the host's logs for `/api/reading` request volume. The app does not log client IPs, so the host's request logs are the only place they may appear.
5. **Tighten if needed.** On a billed project, lower the daily request quota in Google Cloud. If the logs show "Rate limit store unavailable", the caps were counting per instance.
