import type { MetadataRoute } from "next";
import { localizedHref } from "@/lib/localized-href";
import { BASE_URL } from "@/lib/site";

/** A page path in both languages: `/cards` and `/es/cards`. */
const bothLanguages = (path: string) => [localizedHref(path, "en"), localizedHref(path, "es")];

export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: "*",
      allow: ["/", "/cards", "/learn"].flatMap(bothLanguages),
      // Only the API is blocked. Pages that shouldn't be in search results
      // (reading, feedback, sign-in, journal) say `noindex` instead: a blocked
      // page can still be listed as a bare URL, since crawlers never read its
      // noindex (#269). The API has no Spanish version.
      disallow: ["/api/"],
    },
    sitemap: `${BASE_URL}/sitemap.xml`,
  };
}
