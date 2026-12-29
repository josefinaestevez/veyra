import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const supabase = vi.hoisted(() => ({
  codes: [] as string[],
  error: null as { message: string } | null,
  throws: false,
  missingConfig: false,
}));

// Reaches the installed package too, which vitest.config.mts inlines.
vi.mock("@supabase/ssr", () => ({
  createServerClient: (
    _url: string,
    _key: string,
    { cookies }: { cookies: { setAll: (cookies: unknown[], headers: Record<string, string>) => void } }
  ) => ({
    auth: {
      exchangeCodeForSession: async (code: string) => {
        supabase.codes.push(code);
        if (supabase.throws) throw new Error("unexpected");
        if (!supabase.error) cookies.setAll([{ name: "session", value: "new", options: { path: "/" } }], {});
        return { data: {}, error: supabase.error };
      },
    },
  }),
}));

vi.mock("@/lib/supabase/config", () => ({
  getSupabaseConfig: () => (supabase.missingConfig ? null : { url: "https://supabase.test", key: "anon" }),
}));

import { NextRequest } from "next/server";
import { GET } from "./route";

const ORIGIN = "https://veyra.test";

function callback(query: string) {
  return GET(new NextRequest(`${ORIGIN}/auth/callback${query}`));
}

describe("GET /auth/callback", () => {
  beforeEach(() => {
    supabase.codes = [];
    supabase.error = null;
    supabase.throws = false;
    supabase.missingConfig = false;
  });

  it("redirects to the auth error page when Supabase is not configured", async () => {
    const consoleError = vi.spyOn(console, "error").mockImplementation(() => {});
    supabase.missingConfig = true;
    const response = await callback("?code=abc&next=/journal");
    expect(response.status).toBe(303);
    expect(response.headers.get("location")).toBe("/?auth_error=1");
    expect(consoleError).toHaveBeenCalledWith(expect.stringContaining("NEXT_PUBLIC_SUPABASE_URL"));
    expect(supabase.codes).toEqual([]);
  });

  it("sends a reset link home when Supabase is not configured, since the reset page needs it", async () => {
    vi.spyOn(console, "error").mockImplementation(() => {});
    supabase.missingConfig = true;
    const response = await callback("?code=abc&next=/auth/reset-password");
    expect(response.headers.get("location")).toBe("/?auth_error=1");
  });

  it("keeps a Spanish reset link in Spanish when Supabase is not configured", async () => {
    vi.spyOn(console, "error").mockImplementation(() => {});
    supabase.missingConfig = true;
    const response = await callback("?code=abc&next=/es/auth/reset-password");
    expect(response.headers.get("location")).toBe("/es?auth_error=1");
  });

  it("returns to a Spanish page after signing in", async () => {
    const response = await callback("?code=abc&next=/es/journal");
    expect(response.headers.get("location")).toBe("/es/journal");
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("redirects to the auth error page without a code and skips the exchange", async () => {
    const response = await callback("?next=/journal");
    expect(response.status).toBe(303);
    // The journal is private: back to its sign-in page, which shows the error (#211).
    expect(response.headers.get("location")).toBe("/sign-in?next=%2Fjournal&auth_error=1");
    expect(supabase.codes).toEqual([]);
  });

  it("redirects to the auth error page when the code exchange fails", async () => {
    const consoleError = vi.spyOn(console, "error").mockImplementation(() => {});
    supabase.error = { message: "invalid code" };
    const response = await callback("?code=bad&next=/journal");
    expect(response.status).toBe(303);
    expect(response.headers.get("location")).toBe("/sign-in?next=%2Fjournal&auth_error=1");
    expect(supabase.codes).toEqual(["bad"]);
    expect(consoleError).toHaveBeenCalled();
  });

  it("brings a cancelled Google sign-in back to the kept reading, with the error flag", async () => {
    const next = encodeURIComponent("/reading?resume=abc123");
    const response = await callback(`?next=${next}&error=access_denied&error_description=denied`);
    expect(response.headers.get("location")).toBe("/reading?resume=abc123&auth_error=1");
    expect(supabase.codes).toEqual([]);
  });

  it("brings a failed code exchange back to the kept reading, with the error flag", async () => {
    vi.spyOn(console, "error").mockImplementation(() => {});
    supabase.error = { message: "code verifier missing" };
    const response = await callback(`?code=bad&next=${encodeURIComponent("/reading?resume=abc123")}`);
    expect(response.headers.get("location")).toBe("/reading?resume=abc123&auth_error=1");
  });

  it("sends an expired password reset link to the reset page, with the error flag", async () => {
    vi.spyOn(console, "error").mockImplementation(() => {});
    supabase.error = { message: "flow state expired" };
    const response = await callback(`?code=old&next=${encodeURIComponent("/auth/reset-password")}`);
    expect(response.status).toBe(303);
    expect(response.headers.get("location")).toBe("/auth/reset-password?auth_error=1");
    expect(supabase.codes).toEqual(["old"]);
  });

  it("sends a password reset link without a code to the reset page, with the error flag", async () => {
    const response = await callback(
      `?next=${encodeURIComponent("/auth/reset-password")}&error=access_denied&error_code=otp_expired`
    );
    expect(response.headers.get("location")).toBe("/auth/reset-password?auth_error=1");
    expect(supabase.codes).toEqual([]);
  });

  it("signs a valid password reset link in and opens the reset page", async () => {
    const response = await callback(`?code=good&next=${encodeURIComponent("/auth/reset-password")}`);
    expect(response.headers.get("location")).toBe("/auth/reset-password");
    expect(supabase.codes).toEqual(["good"]);
  });

  it("never sends a failed sign-in to an unsafe next path", async () => {
    const response = await callback(`?next=${encodeURIComponent("//evil.com/?resume=x")}`);
    expect(response.headers.get("location")).toBe("/?auth_error=1");
  });

  it("redirects to a safe next path after a successful exchange", async () => {
    const response = await callback(`?code=abc&next=${encodeURIComponent("/journal/42?tab=1#top")}`);
    expect(response.status).toBe(303);
    expect(response.headers.get("location")).toBe("/journal/42?tab=1#top");
    expect(supabase.codes).toEqual(["abc"]);
    expect(response.cookies.get("session")?.value).toBe("new");
    expect(response.headers.get("cache-control")).toBe("private, no-store");
  });

  it("shows the sign-in error when the exchange throws, rather than a server error", async () => {
    vi.spyOn(console, "error").mockImplementation(() => {});
    supabase.throws = true;
    const response = await callback("?code=abc&next=/journal");
    expect(response.status).toBe(303);
    expect(response.headers.get("location")).toBe("/sign-in?next=%2Fjournal&auth_error=1");
    expect(response.cookies.getAll()).toEqual([]);
  });

  it("redirects to / when next is missing", async () => {
    const response = await callback("?code=abc");
    expect(response.headers.get("location")).toBe("/");
  });

  // Raw query strings, so both literal and percent-encoded payloads are covered.
  it.each([
    "//evil.com",
    "/\\evil.com",
    "https://evil.com",
    "%2F%2Fevil.com",
    "%2F%5Cevil.com",
    "/%09/evil.com",
    "/%0A/evil.com",
    "%09//evil.com",
    "/.//evil.com",
    "/%2e%2e//evil.com",
    "javascript:alert(1)",
  ])("redirects to / for the unsafe next %s", async (next) => {
    const response = await callback(`?code=abc&next=${next}`);
    expect(response.status).toBe(303);
    const location = response.headers.get("location")!;
    expect(location).toBe("/");
    expect(new URL(location, ORIGIN).origin).toBe(ORIGIN);
  });
});
