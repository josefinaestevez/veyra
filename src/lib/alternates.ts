import type { Metadata } from "next";
import { localizedHref } from "@/lib/localized-href";
import { BASE_URL } from "@/lib/site";
import type { Language } from "@/lib/translations";

/** The Open Graph locale of each language. */
export const OG_LOCALES: Record<Language, string> = { en: "en_US", es: "es_ES" };

/** The absolute URL of a page (`/cards/the-fool`) in `language`, with no query or hash. English has no prefix. */
export function absoluteUrl(path: string, language: Language): string {
  const href = localizedHref(path.split(/[?#]/)[0] || "/", language);
  return href === "/" ? BASE_URL : `${BASE_URL}${href}`;
}

/**
 * `alternates` for a page: its own canonical URL in `language`, plus the
 * hreflang links to both language versions and `x-default` (English).
 * `path` is the unprefixed path, e.g. `/cards/the-fool`.
 */
export function alternatesFor(path: string, language: Language) {
  return {
    canonical: absoluteUrl(path, language),
    languages: {
      en: absoluteUrl(path, "en"),
      es: absoluteUrl(path, "es"),
      "x-default": absoluteUrl(path, "en"),
    },
  };
}

/**
 * `openGraph` for a page. Next.js replaces the layout's openGraph when a page
 * sets its own, so this carries the site-wide fields too.
 */
export function openGraphFor(
  path: string,
  language: Language,
  { title, description }: { title: string; description: string }
): NonNullable<Metadata["openGraph"]> {
  return {
    title,
    description,
    url: absoluteUrl(path, language),
    locale: OG_LOCALES[language],
    siteName: "Veyra",
    type: "website",
  };
}
