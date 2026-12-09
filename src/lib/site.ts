/** The site's public origin, without a trailing slash. Used for canonical URLs, structured data and the sitemap. */
export const BASE_URL = (process.env.NEXT_PUBLIC_URL ?? "https://veyra-one.vercel.app").replace(/\/+$/, "");
