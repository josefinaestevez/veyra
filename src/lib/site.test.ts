import { describe, expect, it } from "vitest";
import { siteOrigin, supportUrl } from "./site";

describe("supportUrl", () => {
  it("returns an https URL, trimmed", () => {
    expect(supportUrl(" https://ko-fi.com/veyra ")).toBe("https://ko-fi.com/veyra");
  });

  it("completes an address that is missing the slashes", () => {
    expect(supportUrl("https:ko-fi.com/veyra")).toBe("https://ko-fi.com/veyra");
  });

  it.each([undefined, "", "  ", "ko-fi.com/veyra", "http://ko-fi.com/veyra", "javascript:alert(1)"])(
    "returns null for %j",
    (value) => {
      expect(supportUrl(value)).toBeNull();
    }
  );
});

describe("siteOrigin", () => {
  it("uses NEXT_PUBLIC_URL without a trailing slash", () => {
    expect(siteOrigin("https://lucero.example/")).toBe("https://lucero.example");
  });

  it("falls back to the default when it is unset, empty or not absolute", () => {
    for (const value of [undefined, "", "  ", "lucero.example", "/"]) {
      expect(siteOrigin(value)).toBe("https://veyra-one.vercel.app");
    }
  });
});
