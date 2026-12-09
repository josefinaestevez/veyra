import { describe, expect, it } from "vitest";
import { hasLanguagePrefix, languageOfPath, localizedHref, stripLanguagePrefix } from "./localized-href";

describe("stripLanguagePrefix", () => {
  it.each([
    ["/es", "/"],
    ["/es/", "/"],
    ["/es/cards", "/cards"],
    ["/es/cards/the-fool?x=1#y", "/cards/the-fool?x=1#y"],
    ["/es?x=1", "/?x=1"],
    ["/es#top", "/#top"],
    ["/cards", "/cards"],
    ["/", "/"],
    ["/estrella", "/estrella"],
    ["/espejo/es", "/espejo/es"],
  ])("%s -> %s", (input, expected) => expect(stripLanguagePrefix(input)).toBe(expected));
});

describe("hasLanguagePrefix / languageOfPath", () => {
  it("tells the two languages apart", () => {
    expect(hasLanguagePrefix("/es/learn")).toBe(true);
    expect(hasLanguagePrefix("/estrella")).toBe(false);
    expect(languageOfPath("/es")).toBe("es");
    expect(languageOfPath("/learn")).toBe("en");
  });
});

describe("localizedHref", () => {
  it.each([
    ["/", "/es"],
    ["/?auth_error=1", "/es?auth_error=1"],
    ["/#top", "/es#top"],
    ["/cards", "/es/cards"],
    ["/cards/the-fool?x=1#y", "/es/cards/the-fool?x=1#y"],
    ["/es/cards", "/es/cards"],
    ["/es", "/es"],
  ])("Spanish: %s -> %s", (input, expected) => expect(localizedHref(input, "es")).toBe(expected));

  it.each([
    ["/", "/"],
    ["/cards", "/cards"],
    ["/es/cards?x=1", "/cards?x=1"],
    ["/es", "/"],
  ])("English: %s -> %s", (input, expected) => expect(localizedHref(input, "en")).toBe(expected));

  it.each([
    "/api/reading",
    "/auth/callback?next=%2Fes",
    "/_next/static/a.js",
    "https://example.com/cards",
    "//evil.com",
    "#section",
    "mailto:a@b.c",
    "",
  ])("leaves %s alone", (input) => {
    expect(localizedHref(input, "es")).toBe(input);
    expect(localizedHref(input, "en")).toBe(input);
  });

  it("still prefixes pages whose name starts like an unprefixed route", () => {
    expect(localizedHref("/apiary", "es")).toBe("/es/apiary");
    expect(localizedHref("/auth/reset-password", "es")).toBe("/es/auth/reset-password");
  });
});
