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
      // The API has no Spanish version.
      disallow: [...["/reading", "/feedback"].flatMap(bothLanguages), "/api/"],
    },
    sitemap: `${BASE_URL}/sitemap.xml`,
  };
}
