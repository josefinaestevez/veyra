import { describe, expect, it } from "vitest";
import { supportUrl } from "./site";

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
