import { safeRedirectPath } from "@josefinaestevez/auth";
import { languageOfPath, localizedHref, stripLanguagePrefix } from "@/lib/localized-href";
import { isPrivatePage, isSignInPath, signInHref } from "@/lib/private-pages";
import type { Language } from "@/lib/translations";

/** Query parameter of a return URL that carries the code of a kept reading (see lib/pending-reading). */
export const RESUME_PARAM = "resume";

/** Query flag the auth callback adds when sign-in failed. */
export const AUTH_ERROR_PARAM = "auth_error";

/** Where a password reset link signs the reader in to choose a new password. */
export const RESET_PASSWORD_PATH = "/auth/reset-password";

/** Whether a path is the reset-password page, in either language. */
export function isResetPasswordPath(path: string): boolean {
  return stripLanguagePrefix(new URL(path, "http://localhost").pathname) === RESET_PASSWORD_PATH;
}

/**
 * Where the sign-in page sends the reader once signed in (#211): `next` if it
 * is a same-origin path (see safeRedirectPath in @josefinaestevez/auth), otherwise the home page in the
 * sign-in page's language. Never the sign-in page itself, which would loop.
 */
export function signInReturnPath(next: string | null, language: Language): string {
  const safe = safeRedirectPath(next);
  if (safe === "/" || isSignInPath(safe)) return localizedHref("/", language);
  return safe;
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
 * a new link. A private page, or the sign-in page itself, goes back to the
 * sign-in page with its return path, which shows the error (#211). Anywhere else goes home,
 * which shows the error. All of it stays in the language of `next`, which
 * must already be safe (see safeRedirectPath).
 */
export function authFailurePath(next: string): string {
  const url = new URL(next, "http://localhost");
  const language = languageOfPath(url.pathname);
  if (isResetPasswordPath(next)) return localizedHref(`${RESET_PASSWORD_PATH}?${AUTH_ERROR_PARAM}=1`, language);
  // The sign-in page itself (the header's window, opened there), or a private
  // page: back to the sign-in page with its return path kept.
  const signIn = isSignInPath(next)
    ? url
    : isPrivatePage(stripLanguagePrefix(url.pathname))
      ? new URL(signInHref(next, language), "http://localhost")
      : null;
  if (signIn) {
    signIn.searchParams.set(AUTH_ERROR_PARAM, "1");
    return `${signIn.pathname}${signIn.search}`;
  }
  if (!url.searchParams.has(RESUME_PARAM)) return localizedHref(`/?${AUTH_ERROR_PARAM}=1`, language);
  url.searchParams.set(AUTH_ERROR_PARAM, "1");
  return `${url.pathname}${url.search}`;
}
