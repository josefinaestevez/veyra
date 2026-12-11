import { describe, expect, it } from "vitest";
import { READING_TYPES, SPREADS, SPREAD_SIZES, positionLabel, positionsForCount } from "./spreads";
import { translations } from "./translations";

describe("spreads", () => {
  it("has a spread for every reading type, and every size can be saved", () => {
    for (const type of READING_TYPES) expect(positionsForCount(SPREADS[type].positions.length)).not.toBeNull();
    expect(SPREAD_SIZES).toEqual([1, 3, 7]);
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
