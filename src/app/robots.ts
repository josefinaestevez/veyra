import type { MetadataRoute } from "next";

const BASE_URL = process.env.NEXT_PUBLIC_URL ?? "https://veyra-one.vercel.app";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: "*",
      allow: ["/", "/the-tarot", "/learn"],
      disallow: ["/reading", "/feedback", "/api/"],
    },
    sitemap: `${BASE_URL}/sitemap.xml`,
  };
}
