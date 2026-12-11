import { afterEach, describe, expect, it, vi } from "vitest";
import { NextRequest } from "next/server";
import { unstable_doesMiddlewareMatch } from "next/experimental/testing/server";
import { config, proxy } from "./proxy";
import { LANGUAGE_HEADER } from "@/lib/request-language";

const runs = (url: string, headers?: Record<string, string>) => unstable_doesMiddlewareMatch({ config, url, headers });

describe("proxy matcher", () => {
  it.each([
    "/journal",
    "/journal/abc",
    "/auth/reset-password",
    "/auth/callback",
    "/sign-in",
    "/api/readings",
    "/api/readings/abc",
  ])("runs on %s, which reads the session", (url) => expect(runs(url)).toBe(true));

  it.each(["/", "/reading", "/cards", "/cards/the-fool", "/privacy", "/feedback", "/not-a-page"])(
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

  it.each(["/es", "/es/reading", "/es/cards/the-fool", "/es/journal", "/es/auth/reset-password", "/es/not-a-page"])(
    "runs on the Spanish page %s, which it rewrites",
    (url) => expect(runs(url)).toBe(true)
  );

  it("runs on prefetches of Spanish pages, which would find no page without the rewrite", () => {
    const prefetch = { "next-router-prefetch": "1" };
    expect(runs("/es/cards", prefetch)).toBe(true);
    expect(runs("/es", prefetch)).toBe(true);
  });

  it("skips link prefetches of public pages, but not of session routes", () => {
    const prefetch = { "next-router-prefetch": "1" };
    expect(runs("/cards", prefetch)).toBe(false);
    expect(runs("/journal", prefetch)).toBe(true);
    // Some lessons are private: a prefetch must not skip the check.
    expect(runs("/learn/the-suit-of-cups", prefetch)).toBe(true);
    // A browser prefetch or prerender is a document the reader may see.
    expect(runs("/cards", { purpose: "prefetch" })).toBe(true);
  });
});

describe("proxy CSP", () => {
  afterEach(() => vi.unstubAllEnvs());

  it("sets the policy on the response and on the request Next.js renders, with a fresh nonce", async () => {
    vi.stubEnv("NEXT_PUBLIC_SUPABASE_URL", "https://proj.supabase.co");
    vi.stubEnv("NEXT_PUBLIC_SUPABASE_ANON_KEY", "anon-key");
    const first = await proxy(new NextRequest("https://veyra.test/cards"));
    const second = await proxy(new NextRequest("https://veyra.test/cards"));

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

describe("proxy private pages", () => {
  afterEach(() => vi.unstubAllEnvs());

  // No session cookie: Supabase answers "no session" without a request.
  const signedOut = (path: string, headers?: Record<string, string>) => {
    vi.stubEnv("NEXT_PUBLIC_SUPABASE_URL", "https://proj.supabase.co");
    vi.stubEnv("NEXT_PUBLIC_SUPABASE_ANON_KEY", "anon-key");
    return proxy(new NextRequest(`https://veyra.test${path}`, { headers }));
  };

  it.each([
    ["/journal", "/sign-in?next=%2Fjournal"],
    ["/journal/abc?x=1", "/sign-in?next=%2Fjournal%2Fabc%3Fx%3D1"],
    ["/es/journal", "/es/sign-in?next=%2Fes%2Fjournal"],
    ["/es/journal/abc?x=1", "/es/sign-in?next=%2Fes%2Fjournal%2Fabc%3Fx%3D1"],
    ["/learn/the-suit-of-cups", "/sign-in?next=%2Flearn%2Fthe-suit-of-cups"],
    ["/es/learn/the-court-cards", "/es/sign-in?next=%2Fes%2Flearn%2Fthe-court-cards"],
  ])("sends a signed-out visitor from %s to %s with a 307", async (path, target) => {
    const response = await signedOut(path);
    expect(response.status).toBe(307);
    expect(response.headers.get("location")).toBe(`https://veyra.test${target}`);
    expect(response.headers.get("cache-control")).toBe("private, no-store");
  });

  // Next.js can run the proxy again on the path a rewrite leads to (see proxy.ts).
  it("keeps the run after a Spanish rewrite in Spanish", async () => {
    const response = await signedOut("/journal", { [LANGUAGE_HEADER]: "es" });
    expect(response.headers.get("location")).toBe("https://veyra.test/es/sign-in?next=%2Fes%2Fjournal");
  });

  it.each([
    "/",
    "/journalist",
    "/reading",
    "/sign-in?next=%2Fjournal",
    "/auth/reset-password",
    "/api/readings",
    "/learn",
    "/learn/what-tarot-is",
    "/es/learn/reading-three-cards",
    "/learn/no-such-lesson",
  ])("lets a signed-out visitor through to %s", async (path) => {
    const response = await signedOut(path);
    expect(response.status).toBe(200);
    expect(response.headers.get("location")).toBeNull();
  });
});

describe("proxy language", () => {
  afterEach(() => vi.unstubAllEnvs());

  const page = (path: string, headers?: Record<string, string>, init?: { method?: string }) =>
    proxy(new NextRequest(`https://veyra.test${path}`, { ...init, headers }));
  const requestHeader = (response: Response, name: string) => response.headers.get(`x-middleware-request-${name}`);

  it.each([
    ["/es", "/"],
    ["/es/", "/"],
    ["/es/cards/the-fool", "/cards/the-fool"],
    ["/es/cards?x=1", "/cards?x=1"],
  ])("rewrites %s to %s and passes the language on a header", async (path, served) => {
    const response = await page(path);
    expect(response.status).toBe(200);
    expect(response.headers.get("x-middleware-rewrite")).toBe(`https://veyra.test${served}`);
    expect(requestHeader(response, LANGUAGE_HEADER)).toBe("es");
  });

  it("keeps the CSP and its nonce with the rewrite", async () => {
    const response = await page("/es/cards");
    const policy = response.headers.get("content-security-policy")!;
    expect(policy).toMatch(/'nonce-[^']+'/);
    expect(requestHeader(response, "content-security-policy")).toBe(policy);
  });

  it("rewrites /es/journal, which reads the session, like the unprefixed route", async () => {
    vi.stubEnv("NEXT_PUBLIC_SUPABASE_URL", "");
    vi.stubEnv("NEXT_PUBLIC_SUPABASE_ANON_KEY", "");
    const response = await page("/es/journal");
    expect(response.headers.get("x-middleware-rewrite")).toBe("https://veyra.test/journal");
    expect(requestHeader(response, LANGUAGE_HEADER)).toBe("es");
  });

  it("sets no language header on unprefixed pages, and drops a value that is not Spanish", async () => {
    const response = await page("/cards", { [LANGUAGE_HEADER]: "fr" });
    expect(response.headers.get("x-middleware-rewrite")).toBeNull();
    expect(requestHeader(response, LANGUAGE_HEADER)).toBeNull();
  });

  // Next.js can run the proxy again on the path a rewrite leads to (see proxy.ts).
  it("lets the run after the rewrite through: same language, no second rewrite or redirect", async () => {
    const response = await page("/cards", { [LANGUAGE_HEADER]: "es", "accept-language": "es" });
    expect(response.status).toBe(200);
    expect(response.headers.get("x-middleware-rewrite")).toBeNull();
    expect(requestHeader(response, LANGUAGE_HEADER)).toBe("es");
    expect(response.headers.get("content-security-policy")).toMatch(/'nonce-[^']+'/);
  });

  describe("first-visit guess", () => {
    it.each([
      ["/", "/es"],
      ["/cards/the-fool", "/es/cards/the-fool"],
      ["/learn?x=1", "/es/learn?x=1"],
      ["/auth/reset-password", "/es/auth/reset-password"],
    ])("sends a Spanish browser with no saved choice from %s to %s with a 307", async (path, target) => {
      const response = await page(path, { "accept-language": "es-AR,es;q=0.9,en;q=0.5" });
      expect(response.status).toBe(307);
      expect(response.headers.get("location")).toBe(`https://veyra.test${target}`);
      expect(response.headers.get("vary")).toMatch(/Accept-Language/i);
    });

    it.each(["en", "es"])("never redirects when the saved choice is %s, so Back keeps working", async (choice) => {
      const response = await page("/cards", { "accept-language": "es-ES", cookie: `veyra-language=${choice}` });
      expect(response.status).toBe(200);
      expect(response.headers.get("location")).toBeNull();
    });

    it("redirects when the cookie is not a language", async () => {
      const response = await page("/cards", { "accept-language": "es", cookie: "veyra-language=fr" });
      expect(response.status).toBe(307);
    });

    it("leaves English and unspecified browsers alone, and says the page varies", async () => {
      for (const accept of ["en-US,en;q=0.9", "fr", undefined]) {
        const response = await page("/cards", accept ? { "accept-language": accept } : undefined);
        expect(response.status).toBe(200);
      }
      const response = await page("/cards");
      expect(response.headers.get("vary")).toMatch(/Cookie/i);
    });

    it("makes shared caches key on the language header too, so a forged one can't poison the URL", async () => {
      const forged = await page("/cards", { [LANGUAGE_HEADER]: "es" });
      expect(forged.headers.get("vary")).toMatch(new RegExp(LANGUAGE_HEADER, "i"));
      const spanish = await page("/es/cards");
      expect(spanish.headers.get("vary")).toMatch(new RegExp(LANGUAGE_HEADER, "i"));
    });

    it("does not serve API routes, the auth callback, files or metadata routes under /es", async () => {
      for (const path of [
        "/es/api/feedback",
        "/es/auth/callback?code=a",
        "/es/sitemap.xml",
        "/es/robots.txt",
        "/es/manifest.webmanifest",
        "/es/favicon.ico",
        "/es/opengraph-image",
        "/es/twitter-image",
        "/es/icon.svg",
        "/es/apple-icon.png",
        "/es/icon1",
        "/es/cards/the-fool/opengraph-image",
        "/es/learn/the-major-arcana/opengraph-image",
      ]) {
        const response = await page(path);
        expect(response.status, path).toBe(404);
        expect(response.headers.get("x-middleware-rewrite"), path).toBeNull();
      }
    });

    it("still serves Spanish pages whose name only starts like a metadata route", async () => {
      const response = await page("/es/iconography");
      expect(response.status).toBe(200);
      expect(response.headers.get("x-middleware-rewrite")).toBe("https://veyra.test/iconography");
    });

    it("does not redirect Spanish pages", async () => {
      const response = await page("/es/cards", { "accept-language": "es" });
      expect(response.status).toBe(200);
    });

    it("does not redirect files or metadata routes, which have no /es twin", async () => {
      const spanish = { "accept-language": "es" };
      for (const path of ["/cards/the-fool/opengraph-image", "/learn/opengraph-image", "/manifest.webmanifest"]) {
        const response = await page(path, spanish);
        expect(response.status, path).toBe(200);
        expect(response.headers.get("location"), path).toBeNull();
      }
    });

    it("does not redirect the auth callback, API routes or requests that are not reads", async () => {
      const spanish = { "accept-language": "es" };
      expect((await page("/auth/callback?code=a", spanish)).status).toBe(200);
      expect((await page("/api/readings", spanish)).status).toBe(200);
      expect((await page("/api/reading", spanish, { method: "POST" })).status).toBe(200);
      expect((await page("/cards", spanish, { method: "POST" })).status).toBe(200);
    });
  });
});
