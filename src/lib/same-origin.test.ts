import { describe, expect, it } from "vitest";
import { isSameOrigin } from "./same-origin";

function request(headers: Record<string, string>) {
  return new Request("http://localhost/api/account", { method: "DELETE", headers });
}

describe("isSameOrigin", () => {
  it("accepts Sec-Fetch-Site: same-origin", () => {
    expect(isSameOrigin(request({ "sec-fetch-site": "same-origin" }))).toBe(true);
  });

  it.each(["same-site", "cross-site", "none"])("refuses Sec-Fetch-Site: %s, whatever Origin says", (site) => {
    expect(isSameOrigin(request({ "sec-fetch-site": site, origin: "https://veyra.app", host: "veyra.app" }))).toBe(
      false
    );
  });

  it("without Sec-Fetch-Site, accepts an Origin that matches the host", () => {
    expect(
      isSameOrigin(request({ origin: "https://veyra.app", host: "veyra.app", "x-forwarded-proto": "https" }))
    ).toBe(true);
    expect(isSameOrigin(request({ origin: "http://localhost:3000", host: "localhost:3000" }))).toBe(true);
  });

  it("prefers the forwarded host the proxy in front reports", () => {
    expect(
      isSameOrigin(
        request({
          origin: "https://veyra.app",
          host: "internal:8080",
          "x-forwarded-host": "veyra.app",
          "x-forwarded-proto": "https",
        })
      )
    ).toBe(true);
  });

  it("refuses an http origin for a site served over https", () => {
    expect(isSameOrigin(request({ origin: "http://veyra.app", host: "veyra.app", "x-forwarded-proto": "https" }))).toBe(
      false
    );
  });

  it("refuses another origin, a missing Origin and a malformed one", () => {
    expect(isSameOrigin(request({ origin: "https://evil.example", host: "veyra.app" }))).toBe(false);
    expect(isSameOrigin(request({ host: "veyra.app" }))).toBe(false);
    expect(isSameOrigin(request({ origin: "null", host: "veyra.app" }))).toBe(false);
  });
});
