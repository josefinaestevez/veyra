# Quota-friendly AI calls

On top of the per-IP limits, Gemini calls share an instance-wide sliding-window cap of 8 per minute and 200 per day (`src/lib/gemini.ts`), sized for the Gemini free tier. Each call times out after 15 seconds, and each request gets at most one retry, whichever comes first: on malformed output, or 800 ms after a transient 503 `UNAVAILABLE` / 500 `INTERNAL` error. So the worst case is two model calls per request, and they share an 18-second deadline; a retry is only started if at least 5 seconds of it are left. Quota errors are never retried. When the cap or Google's quota is hit (429, `RESOURCE_EXHAUSTED`, or 402), or the model is still overloaded after the retry, the reading route returns 503 `{ "error": "busy" }` with a `Retry-After` header (30 seconds for an overloaded model), and the UI shows a calm "try again in a minute" message.

## Gemini free tier

The app is set up for the Gemini API free tier, which has low limits (roughly 10 requests per minute and a few hundred per day per project). On the free tier Google may use prompts and responses to improve its products, and human reviewers may read them, so the app asks users not to share sensitive personal details in their intentions. Use a paid tier if that is not acceptable.
