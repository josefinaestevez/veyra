import { describe, expect, it } from "vitest";
import { BASE_URL } from "@/lib/site";
import { SHARE_IMAGE, absoluteUrl, alternatesFor, openGraphFor, twitterFor } from "./alternates";

describe("absoluteUrl", () => {
  it("leaves English unprefixed and prefixes Spanish", () => {
    expect(absoluteUrl("/cards/the-fool", "en")).toBe(`${BASE_URL}/cards/the-fool`);
    expect(absoluteUrl("/cards/the-fool", "es")).toBe(`${BASE_URL}/es/cards/the-fool`);
  });

  it("handles the home page", () => {
    expect(absoluteUrl("/", "en")).toBe(BASE_URL);
    expect(absoluteUrl("/", "es")).toBe(`${BASE_URL}/es`);
  });

  it("drops query and hash, and converts an already prefixed path", () => {
    expect(absoluteUrl("/cards?q=fool#x", "en")).toBe(`${BASE_URL}/cards`);
    expect(absoluteUrl("/es/learn?x=1", "en")).toBe(`${BASE_URL}/learn`);
    expect(absoluteUrl("/?x=1", "es")).toBe(`${BASE_URL}/es`);
  });
});

describe("alternatesFor", () => {
  it("canonicalises to the page's own language", () => {
    expect(alternatesFor("/learn", "en").canonical).toBe(`${BASE_URL}/learn`);
    expect(alternatesFor("/learn", "es").canonical).toBe(`${BASE_URL}/es/learn`);
  });

  it("lists both languages and x-default (English) whichever language it is built for", () => {
    const expected = {
      en: `${BASE_URL}/learn`,
      es: `${BASE_URL}/es/learn`,
      "x-default": `${BASE_URL}/learn`,
    };
    expect(alternatesFor("/learn", "en").languages).toEqual(expected);
    expect(alternatesFor("/learn", "es").languages).toEqual(expected);
  });
});

describe("openGraphFor", () => {
  it("sets url and locale for the language", () => {
    expect(openGraphFor("/cards", "es", { title: "t", description: "d" })).toMatchObject({
      url: `${BASE_URL}/es/cards`,
      locale: "es_ES",
      title: "t",
      description: "d",
    });
    expect(openGraphFor("/", "en", { title: "t", description: "d" })).toMatchObject({
      url: BASE_URL,
      locale: "en_US",
    });
  });
});

describe("share image", () => {
  it("is the one static image, on Open Graph and Twitter", () => {
    expect(SHARE_IMAGE.url).toBe("/opengraph-image");
    expect(openGraphFor("/cards/the-fool", "en", { title: "t", description: "d" }).images).toEqual([SHARE_IMAGE]);
    expect(twitterFor({ title: "t", description: "d" })).toEqual({
      title: "t",
      description: "d",
      images: [SHARE_IMAGE],
    });
  });
});
