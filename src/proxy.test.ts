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
  afterEach(() => {
    vi.unstubAllEnvs();
    vi.restoreAllMocks();
  });

  it("passes the request through and warns once instead of failing", async () => {
    vi.stubEnv("NEXT_PUBLIC_SUPABASE_URL", "");
    vi.stubEnv("NEXT_PUBLIC_SUPABASE_ANON_KEY", "");
    const warn = vi.spyOn(console, "warn").mockImplementation(() => {});

    const first = await proxy(new NextRequest("https://veyra.test/journal"));
    const second = await proxy(new NextRequest("https://veyra.test/journal/abc"));

    expect(first.status).toBe(200);
    expect(first.headers.get("x-middleware-next")).toBe("1");
    expect(second.headers.get("x-middleware-next")).toBe("1");
    expect(warn).toHaveBeenCalledTimes(1);
  });
});
