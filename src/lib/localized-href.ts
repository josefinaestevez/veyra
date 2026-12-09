import type { Language } from "@/lib/translations";

/** The path prefix of every Spanish page. English pages have none. */
export const SPANISH_PREFIX = "/es";

/** Routes that are never prefixed: they are not pages, or (the auth callback) are not per language. */
const UNPREFIXED = /^\/(api|auth\/callback|_next)(\/|\?|#|$)/;

const SPANISH_PATH = /^\/es(?=\/|\?|#|$)/;

/** Whether a path (no origin) is under the Spanish prefix: `/es`, `/es/cards`, `/es?x=1`. */
export function hasLanguagePrefix(path: string): boolean {
  return SPANISH_PATH.test(path);
}

/** The language a path is in: Spanish under `/es`, otherwise English. */
export function languageOfPath(path: string): Language {
  return hasLanguagePrefix(path) ? "es" : "en";
}

/**
 * A path without the `/es` prefix: `/es/cards?x=1` becomes `/cards?x=1`, `/es` becomes `/`.
 * Paths without the prefix come back unchanged.
 */
export function stripLanguagePrefix(path: string): string {
  if (!hasLanguagePrefix(path)) return path;
  const rest = path.slice(SPANISH_PREFIX.length);
  return rest === "" || rest.startsWith("?") || rest.startsWith("#") ? `/${rest}` : rest;
}

/**
 * An internal page link in `language`: Spanish gets the `/es` prefix, English
 * has none. A prefixed path is converted either way, so this also switches a
 * path from one language to the other. Query and hash are kept. Anything that
 * is not a root-relative path (full URLs, `#hash`, `mailto:`, `//host`) and the
 * routes that are never prefixed (`/api`, `/auth/callback`) come back unchanged.
 */
export function localizedHref(href: string, language: Language): string {
  if (!href.startsWith("/") || href.startsWith("//") || href.startsWith("/\\")) return href;
  if (UNPREFIXED.test(href)) return href;
  const plain = stripLanguagePrefix(href);
  if (language !== "es") return plain;
  if (plain === "/") return SPANISH_PREFIX;
  // "/?x" and "/#y" become "/es?x" and "/es#y".
  return plain.startsWith("/?") || plain.startsWith("/#")
    ? `${SPANISH_PREFIX}${plain.slice(1)}`
    : `${SPANISH_PREFIX}${plain}`;
}
