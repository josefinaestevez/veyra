import { afterEach, describe, expect, it, vi } from "vitest";
import { NextRequest } from "next/server";
import { unstable_doesMiddlewareMatch } from "next/experimental/testing/server";
import { config, proxy } from "./proxy";

const runs = (url: string) => unstable_doesMiddlewareMatch({ config, url });

describe("proxy matcher", () => {
  it.each(["/journal", "/journal/abc", "/auth/reset-password", "/auth/callback", "/api/readings", "/api/readings/abc"])(
    "refreshes the session on %s",
    (url) => expect(runs(url)).toBe(true)
  );

  it.each([
    "/",
    "/the-tarot",
    "/the-tarot/the-fool",
    "/privacy",
    "/feedback",
    "/api/reading",
    "/api/feedback",
    "/_next/static/a.js",
  ])("skips %s, which never reads the session", (url) => expect(runs(url)).toBe(false));
});

describe("proxy without Supabase settings", () => {
  afterEach(() => vi.unstubAllEnvs());

  it("fails with an error that names the missing variables", async () => {
    vi.stubEnv("NEXT_PUBLIC_SUPABASE_URL", "");
    vi.stubEnv("NEXT_PUBLIC_SUPABASE_ANON_KEY", "");
    await expect(proxy(new NextRequest("https://veyra.test/journal"))).rejects.toThrow(
      /NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY/
    );
  });
});
