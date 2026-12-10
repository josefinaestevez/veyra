import { GoogleGenAI } from "@google/genai";
import { NextResponse } from "next/server";
import { z } from "@/lib/zod";
import { createSharedCap } from "@/lib/shared-limit";

const MODEL = "gemini-3.5-flash-lite";

/** Aborts a model call that hangs; the abort surfaces as a generic failure. */
export const GEMINI_TIMEOUT_MS = 15_000;

/**
 * Overall time budget for one generateJson call, covering every attempt. Each
 * attempt times out after min(GEMINI_TIMEOUT_MS, time left), so a retry can
 * never push a request far past what a single call would take.
 */
export const GEMINI_DEADLINE_MS = 18_000;

/**
 * A retry is only started if at least this much of the deadline is left
 * (after the transient pause), so it is not sent when it cannot realistically
 * finish but would still spend call budget.
 */
export const MIN_ATTEMPT_MS = 5_000;

/**
 * Retries allowed per request, shared by every retry reason (bad output or a
 * transient error), so one request makes at most MAX_RETRIES + 1 model calls.
 */
export const MAX_RETRIES = 1;

/** Pause before retrying a transient (overloaded / internal) Gemini error. */
export const TRANSIENT_RETRY_DELAY_MS = 800;

/** Retry-After sent when Gemini stays overloaded after the retry. */
export const TRANSIENT_RETRY_AFTER_SECONDS = 30;

/**
 * Caps on model calls, sized below the Gemini free tier (roughly 10
 * requests/minute and a few hundred/day per project). They sit on top of the
 * per-IP limits so the app backs off before Google does. Shared by all
 * instances when the store is configured (lib/shared-limit).
 */
export const GEMINI_CALLS_PER_MINUTE = 8;
export const GEMINI_CALLS_PER_DAY = 200;

/** Fallback Retry-After when a quota error does not say how long to wait. */
export const DEFAULT_RETRY_AFTER_SECONDS = 60;

const takeGlobalBudget = createSharedCap("gemini", [
  { windowMs: 60_000, limit: GEMINI_CALLS_PER_MINUTE },
  { windowMs: 24 * 60 * 60_000, limit: GEMINI_CALLS_PER_DAY },
]);

/** Thrown when the app's own call budget is spent; handled like a quota error. */
export class GeminiBusyError extends Error {
  constructor(readonly retryAfterSeconds: number) {
    super("Gemini call budget exhausted");
    this.name = "GeminiBusyError";
  }
}

let client: GoogleGenAI | null = null;

function getClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) throw new Error("GEMINI_API_KEY is not set");
  // @google/genai 3.x defaults the Gemini Developer API to v1; keep v1beta, the version used before the upgrade.
  client ??= new GoogleGenAI({ apiKey, apiVersion: "v1beta", httpOptions: { timeout: GEMINI_TIMEOUT_MS } });
  return client;
}

/**
 * Strips code fences, which models sometimes emit despite JSON mode. Trailing
 * commas are only removed if the text does not parse as-is, because the
 * cleanup regex cannot tell commas inside string values from structural ones.
 */
export function parseModelJson(raw: string): unknown {
  const unfenced = raw
    .trim()
    .replace(/^```(?:json)?\s*/i, "")
    .replace(/\s*```$/, "");
  try {
    return JSON.parse(unfenced);
  } catch {
    return JSON.parse(unfenced.replace(/,(\s*[}\]])/g, "$1"));
  }
}

async function callModel(
  options: { prompt: string; systemInstruction: string; temperature: number },
  deadline: number
): Promise<unknown> {
  const retryAfter = await takeGlobalBudget();
  if (retryAfter > 0) throw new GeminiBusyError(retryAfter);
  // Measured after the budget check, which can wait on the shared store.
  const timeoutMs = Math.min(GEMINI_TIMEOUT_MS, deadline - Date.now());

  const result = await getClient().models.generateContent({
    model: MODEL,
    contents: options.prompt,
    config: {
      systemInstruction: options.systemInstruction,
      responseMimeType: "application/json",
      temperature: options.temperature,
      httpOptions: { timeout: timeoutMs },
    },
  });
  return parseModelJson(result.text ?? "");
}

/**
 * Calls the model and validates its JSON output against `schema`. Each
 * request gets at most one retry (MAX_RETRIES), for whichever comes first:
 * malformed or off-schema output, or a transient error (after
 * TRANSIENT_RETRY_DELAY_MS). So the worst case is two model calls. Quota
 * errors are never retried. All attempts share one GEMINI_DEADLINE_MS
 * deadline; a retry that would not have at least MIN_ATTEMPT_MS left is
 * skipped and the last error is thrown instead.
 */
export async function generateJson<T>(options: {
  prompt: string;
  systemInstruction: string;
  temperature: number;
  schema: z.ZodType<T>;
}): Promise<T> {
  const deadline = Date.now() + GEMINI_DEADLINE_MS;
  let retriesLeft = MAX_RETRIES;

  for (;;) {
    try {
      return options.schema.parse(await callModel(options, deadline));
    } catch (err) {
      const badOutput = err instanceof SyntaxError || err instanceof z.ZodError;
      const transient = !badOutput && isTransientError(err);
      if (!badOutput && !transient) throw err;
      const pauseMs = transient ? TRANSIENT_RETRY_DELAY_MS : 0;
      if (retriesLeft <= 0 || deadline - Date.now() - pauseMs < MIN_ATTEMPT_MS) throw err;
      retriesLeft--;
      if (transient) {
        console.warn("Gemini is temporarily unavailable, retrying:", err);
        await new Promise((resolve) => setTimeout(resolve, pauseMs));
      } else {
        console.warn("Gemini output failed to parse, retrying:", err);
      }
    }
  }
}

function errorField(err: unknown, key: "status" | "code" | "message"): unknown {
  return typeof err === "object" && err !== null ? (err as Record<string, unknown>)[key] : undefined;
}

/**
 * True when a Gemini call failed because a quota, rate limit or billing limit
 * ran out, or the app's own budget did. @google/genai throws ApiError
 * with a numeric HTTP `status` and the JSON error body (which carries
 * "RESOURCE_EXHAUSTED") as its message. 402 (billing) gets the same handling.
 */
export function isQuotaError(err: unknown): boolean {
  if (err instanceof GeminiBusyError) return true;
  const status = errorField(err, "status");
  const code = errorField(err, "code");
  const message = errorField(err, "message");
  return (
    status === 429 ||
    status === 402 ||
    code === 429 ||
    code === 402 ||
    status === "RESOURCE_EXHAUSTED" ||
    (typeof message === "string" && message.includes("RESOURCE_EXHAUSTED"))
  );
}

/**
 * True when Gemini failed in a way worth one quick retry: 503 UNAVAILABLE
 * (e.g. "The model is overloaded" / "experiencing high demand") or 500
 * INTERNAL. Quota errors are never transient, so they are never retried.
 */
export function isTransientError(err: unknown): boolean {
  if (isQuotaError(err)) return false;
  const status = errorField(err, "status");
  const code = errorField(err, "code");
  const message = errorField(err, "message");
  return (
    status === 503 ||
    status === 500 ||
    code === 503 ||
    code === 500 ||
    status === "UNAVAILABLE" ||
    status === "INTERNAL" ||
    (typeof message === "string" &&
      (/"status"\s*:\s*"(UNAVAILABLE|INTERNAL)"/.test(message) || /high demand/i.test(message)))
  );
}

/** Seconds to wait after a quota error: the API's RetryInfo delay if present, else a default. */
export function retryAfterSeconds(err: unknown): number {
  if (err instanceof GeminiBusyError) return err.retryAfterSeconds;
  const message = errorField(err, "message");
  const match = typeof message === "string" ? /"retryDelay"\s*:\s*"(\d+(?:\.\d+)?)s"/.exec(message) : null;
  const seconds = match ? Math.ceil(Number(match[1])) : NaN;
  return seconds > 0 ? Math.min(seconds, 3600) : DEFAULT_RETRY_AFTER_SECONDS;
}

/**
 * The 503 "busy" response for quota errors and for transient errors that
 * outlasted the retry, or null for any other error. Provider messages are
 * never passed to the client.
 */
export function quotaErrorResponse(err: unknown): NextResponse | null {
  let retryAfter: number;
  if (isQuotaError(err)) retryAfter = retryAfterSeconds(err);
  else if (isTransientError(err)) retryAfter = TRANSIENT_RETRY_AFTER_SECONDS;
  else return null;
  return NextResponse.json({ error: "busy" }, { status: 503, headers: { "Retry-After": String(retryAfter) } });
}
