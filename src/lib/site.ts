/** The site's public origin, without a trailing slash. Used for canonical URLs, structured data and the sitemap. */
export const BASE_URL = (process.env.NEXT_PUBLIC_URL ?? "https://veyra-one.vercel.app").replace(/\/+$/, "");

/** The tip jar address to link to, or null when it is unset or not an https URL. */
export function supportUrl(value: string | undefined): string | null {
  const url = value?.trim();
  return url && URL.canParse(url) && new URL(url).protocol === "https:" ? url : null;
}
