import type { Language } from "@/lib/translations";
import { localizedHref, stripLanguagePrefix } from "@/lib/localized-href";

/**
 * Pages only a signed-in reader can open, as path prefixes without the `/es`
 * prefix. A signed-out visitor is sent to the sign-in page by the proxy and
 * comes back after signing in (#211). Adding a private page is one line here.
 *
 * Actions on public pages (saving a reading, marking a lesson as done) are not
 * listed: they keep the sign-in window, so the visitor stays where they are.
 */
export const PRIVATE_PAGES = ["/journal"] as const;

/** The sign-in page, for visitors of private pages (#211). */
export const SIGN_IN_PATH = "/sign-in";

/** Query parameter of the sign-in page that carries the page to return to. */
export const NEXT_PARAM = "next";

/** Whether `pathname` (no `/es` prefix, no query) is a private page or below one. */
export function isPrivatePage(pathname: string): boolean {
  return PRIVATE_PAGES.some((prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`));
}

/**
 * The sign-in page in `language`, set to return to `returnTo` (a path with
 * query, in either language).
 */
export function signInHref(returnTo: string, language: Language): string {
  const query = new URLSearchParams({ [NEXT_PARAM]: returnTo });
  return localizedHref(`${SIGN_IN_PATH}?${query}`, language);
}

/** Whether a path (query allowed) is the sign-in page, in either language. */
export function isSignInPath(path: string): boolean {
  return stripLanguagePrefix(new URL(path, "http://localhost").pathname) === SIGN_IN_PATH;
}
