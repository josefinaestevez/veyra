import { describe, expect, it } from "vitest";
import {
  READING_TYPES,
  SPREADS,
  SPREAD_SIZES,
  positionLabel,
  positionsForCount,
  readingTypeForCount,
  readingTypeFromSearch,
  withoutReadingTypeParam,
} from "./spreads";
import { translations } from "./translations";

describe("spreads", () => {
  it("has a spread for every reading type, and every size can be saved", () => {
    for (const type of READING_TYPES) expect(positionsForCount(SPREADS[type].positions.length)).not.toBeNull();
    expect(SPREAD_SIZES).toEqual([1, 3, 7]);
  });
});

describe("readingTypeForCount", () => {
  it("names the type only where one type has that many cards", () => {
    expect(readingTypeForCount(1)).toBe("daily");
    expect(readingTypeForCount(7)).toBe("deeper");
    expect(readingTypeForCount(3)).toBeNull();
    expect(readingTypeForCount(2)).toBeNull();
  });
});

describe("positionLabel", () => {
  const { positions } = translations.es;

  it("keeps Gemini's label", () => {
    expect(positionLabel("La Raíz", "past", positions)).toBe("La Raíz");
  });

  it("shows a missing label, or one filled with the position key, in the reader's language", () => {
    expect(positionLabel("today", "today", positions)).toBe("Hoy");
    expect(positionLabel(undefined, "future", positions)).toBe("Futuro");
    expect(positionLabel("", "past", positions)).toBe("Pasado");
  });

  it("falls back to the stored position when it isn't one the app knows", () => {
    expect(positionLabel(undefined, "outcome", positions)).toBe("outcome");
  });
});

describe("readingTypeFromSearch", () => {
  it.each([
    ["?type=daily", "daily"],
    ["?type=reflection", "reflection"],
    ["?type=big-picture", "big-picture"],
    ["?type=deeper&x=1", "deeper"],
  ] as const)("reads %s as %s", (search, type) => {
    expect(readingTypeFromSearch(search)).toBe(type);
  });

  it.each(["", "?type=", "?type=Daily", "?type=constructor", "?type=__proto__", "?kind=daily"])(
    "ignores %s",
    (search) => {
      expect(readingTypeFromSearch(search)).toBeNull();
    }
  );
});

describe("withoutReadingTypeParam", () => {
  it("drops only the reading type", () => {
    expect(withoutReadingTypeParam("http://x.test/es/reading?type=daily")).toBe("/es/reading");
    expect(withoutReadingTypeParam("http://x.test/reading?resume=abc&type=deeper#top")).toBe("/reading?resume=abc#top");
  });
});
