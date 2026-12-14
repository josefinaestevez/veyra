import { createHmac, randomUUID } from "node:crypto";
import { NextResponse } from "next/server";
import { LIMIT_ERROR } from "@/lib/api";
import { clientIp, createGlobalCap, createRateLimiter } from "@/lib/rate-limit";

/**
 * Sliding-window limits kept in Upstash Redis, so they hold across serverless
 * instances. Without the store's env vars, or when it fails or is slow, each
 * instance falls back to counting in memory.
 */

export type Window = { windowMs: number; limit: number };

/** How long a request waits for the store before counting in memory instead. */
export const STORE_TIMEOUT_MS = 1_000;

/**
 * After this many failures in a row, an instance leaves the store alone for
 * STORE_PAUSE_MS, so an outage does not make every request pay the timeout. One
 * slow call is not enough: the in-memory counters start empty.
 */
export const STORE_FAILURES_TO_PAUSE = 3;
export const STORE_PAUSE_MS = 30_000;
let failures = 0;
let pausedUntil = 0;

/**
 * Same rules as createGlobalCap, atomically: one sorted set of call times per
 * window, and a call is recorded in all of them only when all allow it.
 * ARGV is now, a unique member, then windowMs and limit for each key.
 * Returns 0 when allowed, otherwise seconds until retry.
 */
export const SLIDING_WINDOW_SCRIPT = `
local now = tonumber(ARGV[1])
local retry = 0
for i, key in ipairs(KEYS) do
  local window = tonumber(ARGV[2 * i + 1])
  redis.call('ZREMRANGEBYSCORE', key, '-inf', now - window)
  if redis.call('ZCARD', key) >= tonumber(ARGV[2 * i + 2]) then
    local oldest = tonumber(redis.call('ZRANGE', key, 0, 0, 'WITHSCORES')[2])
    retry = math.max(retry, math.ceil((oldest + window - now) / 1000))
  end
end
if retry > 0 then return retry end
for i, key in ipairs(KEYS) do
  redis.call('ZADD', key, now, ARGV[2])
  redis.call('PEXPIRE', key, ARGV[2 * i + 1])
end
return 0
`;

/** The Vercel integration sets the KV_ names; Upstash's own console gives the UPSTASH_ ones. */
function storeConfig(): { url: string; token: string } | null {
  // Taken as pairs, so one database's URL is never sent another's token.
  const { env } = process;
  for (const [url, token] of [
    [env.UPSTASH_REDIS_REST_URL, env.UPSTASH_REDIS_REST_TOKEN],
    [env.KV_REST_API_URL, env.KV_REST_API_TOKEN],
  ]) {
    if (url && token) return { url, token };
  }
  if (env.UPSTASH_REDIS_REST_URL || env.UPSTASH_REDIS_REST_TOKEN || env.KV_REST_API_URL || env.KV_REST_API_TOKEN) {
    console.warn("Rate limit store half configured, counting in memory");
  }
  return null;
}

/** Keys the store has refused, with when each is free again. */
type Blocked = Map<string, number>;
const MAX_BLOCKED = 10_000;

/**
 * Returns null when there is no store or it could not answer. A refusal is
 * remembered until its retry time, so a flood from one caller does not use up
 * the store's command quota.
 */
async function takeFromStore(name: string, windows: Window[], now: number, blocked: Blocked): Promise<number | null> {
  const store = storeConfig();
  if (!store) return null;

  const until = blocked.get(name) ?? 0;
  if (until > now) return Math.ceil((until - now) / 1000);
  blocked.delete(name);
  if (pausedUntil > now) return null;

  // Preview and local runs must not spend production's budget. The "veyra" prefix is the app's old name, kept so
  // the rename doesn't reset the counters (#250).
  const keys = windows.map(({ windowMs }) => `veyra:${process.env.VERCEL_ENV ?? "local"}:${name}:${windowMs}`);
  const args = windows.flatMap(({ windowMs, limit }) => [windowMs, limit]);

  try {
    const response = await fetch(store.url, {
      method: "POST",
      headers: { Authorization: `Bearer ${store.token}` },
      body: JSON.stringify(["EVAL", SLIDING_WINDOW_SCRIPT, keys.length, ...keys, now, randomUUID(), ...args]),
      cache: "no-store",
      signal: AbortSignal.timeout(STORE_TIMEOUT_MS),
    });
    const body = (await response.json()) as { result?: unknown; error?: string };
    if (!response.ok || typeof body.result !== "number") {
      throw new Error(body.error ?? `Rate limit store answered ${response.status}`);
    }
    failures = 0;
    if (body.result > 0) {
      if (blocked.size >= MAX_BLOCKED) blocked.delete(blocked.keys().next().value!);
      blocked.set(name, now + body.result * 1000);
    }
    return body.result;
  } catch (err) {
    // Not reset by the pause, so one more failure after it pauses again.
    if (++failures >= STORE_FAILURES_TO_PAUSE) pausedUntil = now + STORE_PAUSE_MS;
    console.warn("Rate limit store unavailable, counting in memory:", err);
    return null;
  }
}

/**
 * Keyed hash of a caller's IP, so the store never holds the address itself.
 * Keyed with the store token because a plain hash of an IP is easy to reverse.
 */
function hashIp(ip: string): string {
  return createHmac("sha256", storeConfig()?.token ?? "local")
    .update(ip)
    .digest("hex");
}

/** A budget shared by every caller. Resolves to 0 when allowed, otherwise seconds until retry. */
export function createSharedCap(name: string, windows: Window[]) {
  const local = createGlobalCap(windows);
  const blocked: Blocked = new Map();
  return async (now = Date.now()): Promise<number> => (await takeFromStore(name, windows, now, blocked)) ?? local(now);
}

/**
 * A per-IP limit for one route. Resolves to a 429 response when the caller is
 * over it, otherwise null. Routes call this before validating the body on
 * purpose: malformed requests then count against the caller too, so garbage
 * floods are throttled as well.
 */
export function createIpLimit(name: string, windows: Window[]) {
  // In memory each window has its own limiter.
  const local = windows.map((window) => ({ ...window, check: createRateLimiter(window) }));
  const blocked: Blocked = new Map();

  // Like the store's script: record only when every window allows the call.
  function takeLocal(key: string, max: (limit: number) => number): number {
    const ask = (record: boolean) =>
      Math.max(...local.map(({ limit, check }) => check(key, max(limit), Date.now(), record)));
    return ask(false) || ask(true);
  }

  return async (request: Request): Promise<NextResponse | null> => {
    const ip = clientIp(request);
    // Requests without an IP share one bucket, so it gets a tighter budget.
    const key = ip ? hashIp(ip) : "unknown";
    const max = (limit: number) => (ip ? limit : Math.ceil(limit / 2));
    const scaled = windows.map(({ windowMs, limit }) => ({ windowMs, limit: max(limit) }));
    const retryAfter = (await takeFromStore(`${name}:${key}`, scaled, Date.now(), blocked)) ?? takeLocal(key, max);
    if (retryAfter === 0) return null;

    return NextResponse.json({ error: LIMIT_ERROR }, { status: 429, headers: { "Retry-After": String(retryAfter) } });
  };
}
