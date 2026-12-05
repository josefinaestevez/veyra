import { describe, expect, it } from "vitest";
import { safeRedirectPath } from "./safe-redirect";

describe("safeRedirectPath", () => {
  it.each(["/", "/journal", "/journal/abc?tab=1#top"])("keeps same-origin path %s", (path) => {
    expect(safeRedirectPath(path)).toBe(path);
  });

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
  ])(
    "falls back to / for %j",
    (next) => {
      expect(safeRedirectPath(next)).toBe("/");
    }
  );
});
