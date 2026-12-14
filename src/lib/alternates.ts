import type { Metadata } from "next";
import { alt, contentType, size } from "@/app/opengraph-image";
import { localizedHref } from "@/lib/localized-href";
import { BASE_URL } from "@/lib/site";
import type { Language } from "@/lib/translations";

/**
 * The one share image (src/app/opengraph-image.tsx), prerendered at build time.
 * Pages that set their own `openGraph` or `twitter` replace the file-based image,
 * so they name it here instead of re-exporting the file per route, which made
 * card and lesson images render again on every request (#216).
 *
 * Social sites cache an image by its URL: change SHARE_IMAGE_VERSION whenever the
 * picture changes, so they fetch the new one.
 */
const SHARE_IMAGE_VERSION = "2"; // 2: Lucero Tarot (#250)
export const SHARE_IMAGE = {
  url: `/opengraph-image?v=${SHARE_IMAGE_VERSION}`,
  ...size,
  alt,
  type: contentType,
};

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
    siteName: "Lucero Tarot",
    type: "website",
    images: [SHARE_IMAGE],
  };
}

/** `twitter` for a page that sets its own title and description, with the share image. */
export function twitterFor({
  title,
  description,
}: {
  title: string;
  description: string;
}): NonNullable<Metadata["twitter"]> {
  // A page's `twitter` replaces the layout's, so the card type is repeated here.
  return { card: "summary_large_image", title, description, images: [SHARE_IMAGE] };
}
