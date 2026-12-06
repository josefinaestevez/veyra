import { NextResponse } from "next/server";

/**
 * Sliding-window rate limiter kept in memory. On serverless each instance
 * has its own window, so this is a best-effort guard rather than a quota.
 * Returns 0 when the request is allowed, otherwise seconds until retry.
 */
export function createRateLimiter({ windowMs, maxKeys = 10_000 }: { windowMs: number; maxKeys?: number }) {
  const hits = new Map<string, number[]>();
  let lastSweep = 0;

  function sweep(now: number) {
    if (now - lastSweep < windowMs) return;
    lastSweep = now;
    for (const [key, times] of hits) {
      if (now - times[times.length - 1] >= windowMs) hits.delete(key);
    }
  }

  return function check(key: string, limit: number, now = Date.now()): number {
    sweep(now);
    const recent = (hits.get(key) ?? []).filter((time) => now - time < windowMs);

    if (recent.length >= limit) {
      hits.set(key, recent);
      return Math.ceil((recent[0] + windowMs - now) / 1000);
    }

    recent.push(now);
    hits.delete(key);
    if (hits.size >= maxKeys) hits.delete(hits.keys().next().value!);
    hits.set(key, recent);
    return 0;
  };
}

export type RateLimiter = ReturnType<typeof createRateLimiter>;

/**
 * Assumes Vercel, which sets x-real-ip to the client address and overwrites
 * any client-supplied value. x-forwarded-for is a fallback for other hosts,
 * but it is only trustworthy behind a proxy that overwrites it (as Vercel
 * does); elsewhere clients can spoof it to dodge or poison rate limits.
 */
export function clientIp(request: Request): string | null {
  const realIp = request.headers.get("x-real-ip")?.trim();
  const forwarded = request.headers.get("x-forwarded-for")?.split(",")[0].trim();
  return realIp || forwarded || null;
}

/**
 * Returns a 429 response when the caller is over `limit`, otherwise null.
 * Routes call this before validating the body on purpose: malformed requests
 * then count against the caller too, so garbage floods are throttled as well.
 */
export function rateLimit(request: Request, limiter: RateLimiter, limit: number): NextResponse | null {
  const ip = clientIp(request);
  // Requests without an IP share one bucket, so it gets a tighter budget.
  const retryAfter = ip ? limiter(ip, limit) : limiter("unknown", Math.ceil(limit / 2));
  if (retryAfter === 0) return null;

  return NextResponse.json(
    { error: "Too many requests" },
    { status: 429, headers: { "Retry-After": String(retryAfter) } },
  );
}

/**
 * Instance-wide budget across several sliding windows (e.g. per minute and
 * per day). Each window keeps a log of call timestamps and counts every call
 * in the last `windowMs`, so a burst straddling a window boundary cannot
 * exceed `limit` the way it could with fixed windows. A call is recorded in
 * every window only when all of them allow it, so a blocked call never uses
 * up budget. A log never holds more than `limit` timestamps, so memory stays
 * bounded. In memory, so per-instance and best-effort like the per-IP
 * limiter. Pruning filters the whole log, so it stays correct when wall-clock
 * jumps leave timestamps out of order. Returns 0 when the call is allowed,
 * otherwise seconds until retry.
 */
export function createGlobalCap(windows: { windowMs: number; limit: number }[]) {
  const state = windows.map((window) => ({ ...window, times: [] as number[] }));

  return function take(now = Date.now()): number {
    let retryAfter = 0;
    for (const window of state) {
      // Full filter rather than trimming the front: if the wall clock jumps
      // back, timestamps are no longer in order and expired ones can sit
      // anywhere in the log.
      window.times = window.times.filter((time) => now - time < window.windowMs);
      if (window.times.length >= window.limit) {
        const oldest = Math.min(...window.times);
        retryAfter = Math.max(retryAfter, Math.ceil((oldest + window.windowMs - now) / 1000));
      }
    }
    if (retryAfter > 0) return retryAfter;
    for (const window of state) window.times.push(now);
    return 0;
  };
}
