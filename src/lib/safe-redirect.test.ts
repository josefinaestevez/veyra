import { describe, expect, it } from "vitest";
import { authCallbackUrl, authFailurePath, isResetPasswordPath, safeRedirectPath } from "./safe-redirect";

describe("safeRedirectPath", () => {
  it.each(["/", "/journal", "/journal/abc?tab=1#top", "/es", "/es/journal", "/es/reading?resume=abc#top"])(
    "keeps same-origin path %s",
    (path) => {
      expect(safeRedirectPath(path)).toBe(path);
    }
  );

  it.each([
    null,
    "",
    "journal",
    "https://evil.com",
    "//evil.com",
    "/\\evil.com",
    "/\t/evil.com",
    "/.//evil.com",
    "/..//evil.com",
    "/%2e%2e//evil.com",
  ])("falls back to / for %j", (next) => {
    expect(safeRedirectPath(next)).toBe("/");
  });
});

describe("authCallbackUrl", () => {
  const origin = "https://veyra.example";

  it("returns to the given page through the callback", () => {
    const url = new URL(authCallbackUrl(origin, "/reading"));
    expect(url.origin).toBe(origin);
    expect(url.pathname).toBe("/auth/callback");
    expect(url.searchParams.get("next")).toBe("/reading");
  });

  it("keeps the query string of the page", () => {
    const url = new URL(authCallbackUrl(origin, "/journal?page=2"));
    expect(url.searchParams.get("next")).toBe("/journal?page=2");
  });

  it.each([null, "/", "//evil.com", "https://evil.com"])("omits next for %j", (returnTo) => {
    expect(authCallbackUrl(origin, returnTo)).toBe(`${origin}/auth/callback`);
  });
});

describe("authFailurePath", () => {
  it("returns to a page that kept a reading, with the error flag", () => {
    expect(authFailurePath("/reading?resume=abc")).toBe("/reading?resume=abc&auth_error=1");
  });

  it.each(["/auth/reset-password", "/auth/reset-password?x=1", "/auth/reset-password#top"])(
    "sends a failed password reset link from %j to the reset page, with the error flag",
    (next) => {
      expect(authFailurePath(next)).toBe("/auth/reset-password?auth_error=1");
    }
  );

  it.each(["/", "/journal", "/cards?x=1", "/auth", "/auth/reset-password/x"])(
    "goes home with the error flag from %j",
    (next) => {
      expect(authFailurePath(next)).toBe("/?auth_error=1");
    }
  );
});

describe("Spanish pages", () => {
  it("carries a Spanish return page through the callback", () => {
    const url = new URL(authCallbackUrl("https://veyra.example", "/es/journal?page=2"));
    expect(url.pathname).toBe("/auth/callback");
    expect(url.searchParams.get("next")).toBe("/es/journal?page=2");
  });

  it("keeps a failed sign-in in Spanish", () => {
    expect(authFailurePath("/es/journal")).toBe("/es?auth_error=1");
    expect(authFailurePath("/es/auth/reset-password")).toBe("/es/auth/reset-password?auth_error=1");
    expect(authFailurePath("/es/reading?resume=abc")).toBe("/es/reading?resume=abc&auth_error=1");
  });

  it("recognizes the reset page in both languages", () => {
    expect(isResetPasswordPath("/auth/reset-password?x=1")).toBe(true);
    expect(isResetPasswordPath("/es/auth/reset-password")).toBe(true);
    expect(isResetPasswordPath("/es/journal")).toBe(false);
  });
});
