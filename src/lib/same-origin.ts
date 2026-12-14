import { requestProtocol } from "@/lib/supabase/cookie-options";

/**
 * Whether a request comes from the app's own pages, for routes that change
 * account data (#245). The session cookie is `SameSite=Lax`, which already
 * keeps it off cross-site `fetch` calls; this is the second lock.
 *
 * Browsers send `Sec-Fetch-Site` on every fetch: only `same-origin` passes.
 * Older browsers that don't send it still send `Origin` on a DELETE or POST,
 * which must match the scheme and host the request was sent to (as the proxy
 * in front reports them in `X-Forwarded-Proto` and `X-Forwarded-Host`). A
 * request with neither is refused.
 */
export function isSameOrigin(request: Request): boolean {
  const site = request.headers.get("sec-fetch-site");
  if (site) return site === "same-origin";

  const origin = request.headers.get("origin");
  if (!origin) return false;
  const host = (request.headers.get("x-forwarded-host") ?? request.headers.get("host"))?.split(",")[0].trim();
  if (!host) return false;
  const protocol = requestProtocol(request.headers, new URL(request.url).protocol);
  try {
    const url = new URL(origin);
    return url.protocol === protocol && url.host === host.toLowerCase();
  } catch {
    return false;
  }
}
