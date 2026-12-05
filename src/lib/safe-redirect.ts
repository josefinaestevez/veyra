/**
 * Returns `next` only if it is a same-origin relative path, otherwise "/".
 * Parsing against a base catches tricks like "//evil.com", "/\evil.com"
 * or "/\t/evil.com" that a plain startsWith("/") check would let through.
 * The normalized path is checked too: dot segments can collapse "/.//evil.com"
 * into "//evil.com", which is protocol-relative if used as a relative URL.
 */
export function safeRedirectPath(next: string | null): string {
  if (!next?.startsWith("/")) return "/";

  const base = "http://localhost";
  const url = new URL(next, base);
  if (url.origin !== base || url.pathname.startsWith("//")) return "/";

  return `${url.pathname}${url.search}${url.hash}`;
}

/**
 * OAuth `redirectTo` for the auth callback route, carrying the page to return
 * to as `next`. The path goes through safeRedirectPath here and again in the
 * callback, which never trusts the query string.
 */
export function authCallbackUrl(origin: string, returnTo: string | null): string {
  const next = safeRedirectPath(returnTo);
  const url = new URL("/auth/callback", origin);
  if (next !== "/") url.searchParams.set("next", next);
  return url.toString();
}
