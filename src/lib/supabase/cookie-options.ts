/**
 * Options for the Supabase session cookies. `@supabase/ssr` sets `path`,
 * `sameSite` and `maxAge` but not `secure`, so without this the cookies could
 * travel over plain http on a host that doesn't force HTTPS. Always `Secure`
 * in production (a TLS proxy in front can make the request look like http);
 * elsewhere only over https, so `next dev` on http://localhost still signs in.
 * `@josefinaestevez/auth` does the same once Veyra adopts it (#7).
 */
export function sessionCookieOptions(protocol: string): { secure: boolean } {
  return { secure: process.env.NODE_ENV === "production" || protocol !== "http:" };
}
