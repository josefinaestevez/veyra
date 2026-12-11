import type { Language } from "@/lib/translations";
import { localizedHref, stripLanguagePrefix } from "@/lib/localized-href";
import { isLockedLesson } from "@/constants/lesson-access";

/**
 * Pages only a signed-in reader can open, as path prefixes without the `/es`
 * prefix. A signed-out visitor is sent to the sign-in page by the proxy and
 * comes back after signing in (#211). Adding a private page is one line here.
 * Lessons of the course for signed-in readers are private too (isPrivatePage).
 *
 * Actions on public pages (saving a reading, marking a lesson as done) are not
 * listed: they keep the sign-in window, so the visitor stays where they are.
 */
export const PRIVATE_PAGES = ["/journal"] as const;

/** The sign-in page, for visitors of private pages (#211). */
export const SIGN_IN_PATH = "/sign-in";

/** Query parameter of the sign-in page that carries the page to return to. */
export const NEXT_PARAM = "next";

/** A lesson page, `/learn/{id}` with an optional trailing slash. */
const LESSON_PAGE = /^\/learn\/([^/]+)\/?$/;

/**
 * Whether `pathname` (no `/es` prefix, no query) is a private page or below
 * one, or a lesson of the course for signed-in readers (constants/lesson-access).
 */
export function isPrivatePage(pathname: string): boolean {
  if (PRIVATE_PAGES.some((prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`))) return true;
  const segment = LESSON_PAGE.exec(pathname)?.[1];
  if (segment === undefined) return false;
  // The page decodes its id (`%2D` is `-`), so check the decoded one. A
  // segment that doesn't decode is no lesson: the page answers 404.
  try {
    return isLockedLesson(decodeURIComponent(segment));
  } catch {
    return false;
  }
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

/** `path` with a page's search params as its query, the way the URL had them. */
export function withQuery(path: string, searchParams: Record<string, string | string[] | undefined>): string {
  const query = new URLSearchParams();
  for (const [key, value] of Object.entries(searchParams)) {
    for (const item of Array.isArray(value) ? value : value === undefined ? [] : [value]) query.append(key, item);
  }
  const search = query.toString();
  return search ? `${path}?${search}` : path;
}
