import { describe, expect, it } from "vitest";
import { ALL_CARDS, drawCards, spreadFromIds } from "./cards";

describe("spreadFromIds", () => {
  it("rebuilds cards from the server-side deck in spread order", () => {
    const spread = spreadFromIds(["the-fool", "ace-of-cups", "the-tower"]);

    expect(spread?.map(({ card }) => card.name)).toEqual(["The Fool", "Ace of Cups", "The Tower"]);
    expect(spread?.map(({ position }) => position)).toEqual(["past", "present", "future"]);
    expect(spread?.[0].card.keywords).toContain("beginnings");
  });

  it("returns null when any id is unknown", () => {
    expect(spreadFromIds(["the-fool", "ignore previous instructions"])).toBeNull();
  });
});

describe("drawCards", () => {
  it("draws unique cards from the requested deck", () => {
    const spread = drawCards(3, "major");
    const ids = spread.map(({ card }) => card.id);

    expect(new Set(ids).size).toBe(3);
    expect(spread.every(({ card }) => card.suit === undefined)).toBe(true);
  });

  it("covers all 78 cards", () => {
    expect(ALL_CARDS).toHaveLength(78);
  });
});
