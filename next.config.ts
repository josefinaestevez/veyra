import type { NextConfig } from "next";

/**
 * Basic security headers on every response (#87). The Content-Security-Policy is set per
 * request in src/proxy.ts, since it carries a fresh nonce for the scripts Next.js adds (#135).
 */
const securityHeaders = [
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
  { key: "X-Frame-Options", value: "DENY" },
];

const nextConfig: NextConfig = {
  poweredByHeader: false,
  async redirects() {
    // The card browser moved from /the-tarot to /cards (#183); keep old and shared links working.
    // Redirects run before the proxy, so the Spanish URLs need their own entries: without
    // them, /es/the-tarot reached the proxy, which strips /es, and it ended up a 404 on
    // Vercel (and the English /cards on a local `next start`) (#210).
    return [
      { source: "/es/the-tarot", destination: "/es/cards", permanent: true },
      { source: "/es/the-tarot/:path*", destination: "/es/cards/:path*", permanent: true },
      { source: "/the-tarot", destination: "/cards", permanent: true },
      { source: "/the-tarot/:path*", destination: "/cards/:path*", permanent: true },
      // Pages share one static image now (#216); send links to the old per-route images there.
      ...["/cards", "/cards/:id", "/learn", "/learn/:lesson", "/privacy"].map((page) => ({
        source: `${page}/opengraph-image`,
        destination: "/opengraph-image",
        permanent: true,
      })),
    ];
  },
  async headers() {
    return [{ source: "/:path*", headers: securityHeaders }];
  },
};

export default nextConfig;
