/**
 * The protocol the browser used (`"https:"`), as the proxy in front reports it
 * in `X-Forwarded-Proto` (Vercel sets it). The first value counts when there
 * are several; without the header, or with an empty one, `fallback` is used.
 */
export function requestProtocol(headers: Pick<Headers, "get">, fallback: string): string {
  const forwarded = headers.get("x-forwarded-proto")?.split(",")[0].trim().toLowerCase();
  return forwarded ? `${forwarded}:` : fallback;
}
