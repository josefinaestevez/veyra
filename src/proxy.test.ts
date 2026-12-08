import { afterEach, describe, expect, it, vi } from "vitest";
import { NextRequest } from "next/server";
import { unstable_doesMiddlewareMatch } from "next/experimental/testing/server";
import { config, proxy } from "./proxy";

const runs = (url: string, headers?: Record<string, string>) => unstable_doesMiddlewareMatch({ config, url, headers });

describe("proxy matcher", () => {
  it.each(["/journal", "/journal/abc", "/auth/reset-password", "/auth/callback", "/api/readings", "/api/readings/abc"])(
    "runs on %s, which reads the session",
    (url) => expect(runs(url)).toBe(true)
  );

  it.each(["/", "/reading", "/the-tarot", "/the-tarot/the-fool", "/privacy", "/feedback", "/not-a-page"])(
    "runs on the page %s, for the CSP",
    (url) => expect(runs(url)).toBe(true)
  );

  it.each([
    "/api/reading",
    "/api/feedback",
    "/_next/static/a.js",
    "/_next/image?url=x",
    "/favicon.ico",
    "/images/cards/major/the-fool.jpg",
    "/robots.txt",
    "/sitemap.xml",
    "/opengraph-image",
    "/icon.svg",
    "/apple-icon.png",
    "/_vercel/insights/view",
    "/.well-known/security.txt",
  ])("skips %s, which is not a page and never reads the session", (url) => expect(runs(url)).toBe(false));

  it("skips link prefetches of public pages, but not of session routes", () => {
    const prefetch = { "next-router-prefetch": "1" };
    expect(runs("/the-tarot", prefetch)).toBe(false);
    expect(runs("/journal", prefetch)).toBe(true);
    // A browser prefetch or prerender is a document the reader may see.
    expect(runs("/the-tarot", { purpose: "prefetch" })).toBe(true);
  });
});

describe("proxy CSP", () => {
  afterEach(() => vi.unstubAllEnvs());

  it("sets the policy on the response and on the request Next.js renders, with a fresh nonce", async () => {
    vi.stubEnv("NEXT_PUBLIC_SUPABASE_URL", "https://proj.supabase.co");
    vi.stubEnv("NEXT_PUBLIC_SUPABASE_ANON_KEY", "anon-key");
    const first = await proxy(new NextRequest("https://veyra.test/the-tarot"));
    const second = await proxy(new NextRequest("https://veyra.test/the-tarot"));

    const policy = first.headers.get("content-security-policy")!;
    expect(policy).toMatch(/script-src 'self' 'nonce-[^']+' 'strict-dynamic'/);
    expect(policy).toContain("connect-src 'self' https://proj.supabase.co");
    expect(first.headers.get("x-middleware-request-content-security-policy")).toBe(policy);
    expect(second.headers.get("content-security-policy")).not.toBe(policy);
  });

  it("upgrades insecure requests only behind https", async () => {
    const plain = await proxy(new NextRequest("http://localhost:3000/"));
    const forwarded = await proxy(
      new NextRequest("http://localhost:3000/", { headers: { "x-forwarded-proto": "https" } })
    );
    expect(plain.headers.get("content-security-policy")).not.toContain("upgrade-insecure-requests");
    expect(forwarded.headers.get("content-security-policy")).toContain("upgrade-insecure-requests");
  });

  it("needs no Supabase settings on public pages, which don't read the session", async () => {
    vi.stubEnv("NEXT_PUBLIC_SUPABASE_URL", "");
    vi.stubEnv("NEXT_PUBLIC_SUPABASE_ANON_KEY", "");
    const response = await proxy(new NextRequest("https://veyra.test/"));
    expect(response.headers.get("content-security-policy")).toContain("connect-src 'self';");
  });
});

describe("proxy without Supabase settings", () => {
  afterEach(() => vi.unstubAllEnvs());

  // The routes handle it: the callback redirects to its failure page, and the
  // pages that need Supabase fail with an error naming the variables.
  it.each(["/journal", "/auth/callback?code=abc", "/api/readings"])("lets %s run", async (path) => {
    vi.stubEnv("NEXT_PUBLIC_SUPABASE_URL", "");
    vi.stubEnv("NEXT_PUBLIC_SUPABASE_ANON_KEY", "");
    const response = await proxy(new NextRequest(`https://veyra.test${path}`));
    expect(response.headers.get("x-middleware-next")).toBe("1");
  });
});
