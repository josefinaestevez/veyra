import { afterEach, describe, expect, it, vi } from "vitest";
import { sessionCookieOptions } from "./cookie-options";

afterEach(() => vi.unstubAllEnvs());

describe("sessionCookieOptions", () => {
  it("is Secure over https", () => {
    vi.stubEnv("NODE_ENV", "development");
    expect(sessionCookieOptions("https:")).toEqual({ secure: true });
  });

  it("is not Secure over plain http outside production, so local sign-in works", () => {
    vi.stubEnv("NODE_ENV", "development");
    expect(sessionCookieOptions("http:")).toEqual({ secure: false });
  });

  it("is always Secure in production, even when a TLS proxy forwards plain http", () => {
    vi.stubEnv("NODE_ENV", "production");
    expect(sessionCookieOptions("http:")).toEqual({ secure: true });
  });
});
