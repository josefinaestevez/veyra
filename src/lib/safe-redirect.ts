/** Query parameter of a return URL that carries the code of a kept reading (see lib/pending-reading). */
export const RESUME_PARAM = "resume";

/** Query flag the auth callback adds when sign-in failed. */
export const AUTH_ERROR_PARAM = "auth_error";

/** Where a password reset link signs the reader in to choose a new password. */
export const RESET_PASSWORD_PATH = "/auth/reset-password";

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

/**
 * Where a failed sign-in lands, as a path. A page that kept a reading for the
 * sign-in (`?resume=` in `next`) gets the reader back, with `auth_error=1` so
 * it shows the error and doesn't save the reading on its own. A password reset
 * link that failed or expired goes to the reset page, which says so and offers
 * a new link. Anywhere else goes home, which shows the error. `next` must
 * already be safe (see safeRedirectPath).
 */
export function authFailurePath(next: string): string {
  const url = new URL(next, "http://localhost");
  if (url.pathname === RESET_PASSWORD_PATH) return `${RESET_PASSWORD_PATH}?${AUTH_ERROR_PARAM}=1`;
  if (!url.searchParams.has(RESUME_PARAM)) return `/?${AUTH_ERROR_PARAM}=1`;
  url.searchParams.set(AUTH_ERROR_PARAM, "1");
  return `${url.pathname}${url.search}`;
}
