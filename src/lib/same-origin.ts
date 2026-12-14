/**
 * Whether a request comes from Veyra's own pages, for routes that change
 * account data (#245). The session cookie is `SameSite=Lax`, which already
 * keeps it off cross-site `fetch` calls; this is the second lock.
 *
 * Browsers send `Sec-Fetch-Site` on every fetch: only `same-origin` passes.
 * Older browsers that don't send it still send `Origin` on a DELETE or POST,
 * which must match the host the request was sent to (as the proxy in front
 * reports it in `X-Forwarded-Host`). A request with neither is refused.
 */
export function isSameOrigin(request: Request): boolean {
  const site = request.headers.get("sec-fetch-site");
  if (site) return site === "same-origin";

  const origin = request.headers.get("origin");
  if (!origin) return false;
  const host = (request.headers.get("x-forwarded-host") ?? request.headers.get("host"))?.split(",")[0].trim();
  if (!host) return false;
  try {
    return new URL(origin).host === host.toLowerCase();
  } catch {
    return false;
  }
}
