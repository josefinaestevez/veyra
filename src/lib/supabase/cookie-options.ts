/**
 * Options for the Supabase session cookies. `@supabase/ssr` sets `path`,
 * `sameSite` and `maxAge` but not `secure`, so without this the cookies could
 * travel over plain http on a host that doesn't force HTTPS. Always `Secure`
 * in production (a TLS proxy in front can make the request look like http);
 * elsewhere only over https, so `next dev` on http://localhost still signs in.
 * A production build served over plain http only keeps its session on
 * `localhost` in Chrome and Firefox, which accept `Secure` cookies there (see docs/supabase-auth.md).
 * `@josefinaestevez/auth` does the same once this app adopts it (#7).
 */
export function sessionCookieOptions(protocol: string): { secure: boolean } {
  return { secure: process.env.NODE_ENV === "production" || protocol !== "http:" };
}

/**
 * The protocol the browser used (`"https:"`), as the proxy in front reports it
 * in `X-Forwarded-Proto` (Vercel sets it). The first value counts when there
 * are several; without the header, or with an empty one, `fallback` is used.
 */
export function requestProtocol(headers: Pick<Headers, "get">, fallback: string): string {
  const forwarded = headers.get("x-forwarded-proto")?.split(",")[0].trim().toLowerCase();
  return forwarded ? `${forwarded}:` : fallback;
}
