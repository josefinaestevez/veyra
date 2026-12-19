const DEFAULT_ORIGIN = "https://veyra-one.vercel.app";

/**
 * The site's public origin from `NEXT_PUBLIC_URL`, without a trailing slash, or the default when it is
 * unset, empty (as `.env.example` ships it) or not an absolute URL: canonical URLs, the sitemap and
 * ui's `breadcrumbs()` (which throws on a relative URL) all need an absolute one.
 */
export function siteOrigin(value: string | undefined): string {
  const url = value?.trim().replace(/\/+$/, "");
  return url && URL.canParse(url) ? url : DEFAULT_ORIGIN;
}

/** The site's public origin, without a trailing slash. Used for canonical URLs, structured data and the sitemap. */
export const BASE_URL = siteOrigin(process.env.NEXT_PUBLIC_URL);

/** The tip jar address to link to, or null when it is unset or not an https URL. */
export function supportUrl(value: string | undefined): string | null {
  const url = value?.trim();
  if (!url || !URL.canParse(url)) return null;
  // The normalized form: a browser would read a raw "https:ko-fi.com/x" as a path on this site.
  const parsed = new URL(url);
  return parsed.protocol === "https:" ? parsed.href : null;
}
