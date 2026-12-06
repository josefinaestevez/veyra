import { describe, expect, it } from "vitest";
import { unstable_doesMiddlewareMatch } from "next/experimental/testing/server";
import { config } from "./proxy";

const runs = (url: string) => unstable_doesMiddlewareMatch({ config, url });

describe("proxy matcher", () => {
  it.each(["/journal", "/journal/abc", "/auth/reset-password", "/auth/callback", "/api/readings", "/api/readings/abc"])(
    "refreshes the session on %s",
    (url) => expect(runs(url)).toBe(true),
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
