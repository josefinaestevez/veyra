import type { Language } from "@/lib/translations";

/**
 * The cookie that remembers the reader's language, so the server can render it on the first paint.
 * Still named after the app's old name (Veyra): renaming it would forget every reader's choice (#250).
 */
export const LANGUAGE_COOKIE = "veyra-language";

/** One year, in seconds. */
export const LANGUAGE_COOKIE_MAX_AGE = 60 * 60 * 24 * 365;

/** A stored value as a language, or null when it isn't one. */
export function parseLanguage(value: string | null | undefined): Language | null {
  return value === "en" || value === "es" ? value : null;
}

/** The language of the first tag of an `Accept-Language` header: Spanish for `es`, `es-AR`..., else English. */
export function languageFromAcceptLanguage(header: string | null | undefined): Language {
  const first = header?.split(",")[0]?.split(";")[0]?.trim().split("-")[0]?.toLowerCase();
  return first === "es" ? "es" : "en";
}

/** The saved choice if there is one, otherwise what the browser asks for. */
export function resolveLanguage(
  cookie: string | null | undefined,
  acceptLanguage: string | null | undefined
): Language {
  return parseLanguage(cookie) ?? languageFromAcceptLanguage(acceptLanguage);
}

/** The value for `document.cookie` that saves `language`. */
export function languageCookie(language: Language): string {
  return `${LANGUAGE_COOKIE}=${language}; path=/; max-age=${LANGUAGE_COOKIE_MAX_AGE}; samesite=lax`;
}
