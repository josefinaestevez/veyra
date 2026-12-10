import { createHmac, randomUUID } from "node:crypto";
import { NextResponse } from "next/server";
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
  const url = process.env.UPSTASH_REDIS_REST_URL || process.env.KV_REST_API_URL;
  const token = process.env.UPSTASH_REDIS_REST_TOKEN || process.env.KV_REST_API_TOKEN;
  return url && token ? { url, token } : null;
}

/** Returns null when there is no store or it could not answer. */
async function takeFromStore(name: string, windows: Window[], now: number): Promise<number | null> {
  const store = storeConfig();
  if (!store) return null;

  // Preview and local runs must not spend production's budget.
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
    return body.result;
  } catch (err) {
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
  return async (now = Date.now()): Promise<number> => (await takeFromStore(name, windows, now)) ?? local(now);
}

/**
 * A per-IP limit for one route. Resolves to a 429 response when the caller is
 * over it, otherwise null. Routes call this before validating the body on
 * purpose: malformed requests then count against the caller too, so garbage
 * floods are throttled as well.
 */
export function createIpLimit(name: string, { windowMs, limit }: Window) {
  const local = createRateLimiter({ windowMs });

  return async (request: Request): Promise<NextResponse | null> => {
    const ip = clientIp(request);
    // Requests without an IP share one bucket, so it gets a tighter budget.
    const key = ip ? hashIp(ip) : "unknown";
    const max = ip ? limit : Math.ceil(limit / 2);
    const retryAfter =
      (await takeFromStore(`${name}:${key}`, [{ windowMs, limit: max }], Date.now())) ?? local(key, max);
    if (retryAfter === 0) return null;

    return NextResponse.json(
      { error: "Too many requests" },
      { status: 429, headers: { "Retry-After": String(retryAfter) } }
    );
  };
}
