import { describe, expect, it } from "vitest";
import { languageCookie, languageFromAcceptLanguage, parseLanguage, resolveLanguage } from "./language";

describe("parseLanguage", () => {
  it("accepts the two languages and nothing else", () => {
    expect(parseLanguage("en")).toBe("en");
    expect(parseLanguage("es")).toBe("es");
    expect(parseLanguage("fr")).toBeNull();
    expect(parseLanguage("")).toBeNull();
    expect(parseLanguage(undefined)).toBeNull();
  });
});

describe("languageFromAcceptLanguage", () => {
  it("is Spanish when the first language is Spanish, in any region", () => {
    expect(languageFromAcceptLanguage("es")).toBe("es");
    expect(languageFromAcceptLanguage("es-AR,es;q=0.9,en;q=0.8")).toBe("es");
    expect(languageFromAcceptLanguage(" ES-es")).toBe("es");
  });

  it("is English otherwise, including when the header is missing", () => {
    expect(languageFromAcceptLanguage("en-US,en;q=0.9,es;q=0.8")).toBe("en");
    expect(languageFromAcceptLanguage("fr-FR")).toBe("en");
    expect(languageFromAcceptLanguage("")).toBe("en");
    expect(languageFromAcceptLanguage(null)).toBe("en");
  });
});

describe("resolveLanguage", () => {
  it("prefers the saved choice over the browser", () => {
    expect(resolveLanguage("en", "es-ES")).toBe("en");
    expect(resolveLanguage("es", "en-US")).toBe("es");
  });

  it("falls back to the browser when the cookie is missing or invalid", () => {
    expect(resolveLanguage(undefined, "es-ES")).toBe("es");
    expect(resolveLanguage("klingon", "es-ES")).toBe("es");
    expect(resolveLanguage(undefined, undefined)).toBe("en");
  });
});

describe("languageCookie", () => {
  it("lasts a year, for the whole site", () => {
    expect(languageCookie("es")).toBe("veyra-language=es; path=/; max-age=31536000; samesite=lax");
  });
});

describe("languageFromAcceptLanguage primary subtag", () => {
  it("does not treat tags that merely start with es as Spanish", () => {
    expect(languageFromAcceptLanguage("est")).toBe("en");
    expect(languageFromAcceptLanguage("es-AR;q=0.9")).toBe("es");
  });
});
